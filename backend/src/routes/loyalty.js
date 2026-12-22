const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../supabaseClient');

// Middleware: valida que el request venga con un JWT válido y que el usuario sea 'admin'
async function requireAdmin(req, res, next) {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({ error: 'Supabase no está configurado en el servidor.' });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token de autorización requerido.' });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);

    if (authError || !userData?.user) {
      return res.status(401).json({ error: 'Sesión inválida o expirada.' });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, rol, nombre')
      .eq('id', userData.user.id)
      .single();

    if (profileError || !profile || profile.rol !== 'admin') {
      return res.status(403).json({ error: 'Acceso denegado: solo administradores.' });
    }

    req.adminUser = profile;
    next();
  } catch (err) {
    console.error('Error en requireAdmin:', err);
    res.status(500).json({ error: 'Error interno al validar permisos.' });
  }
}

// GET /api/loyalty/customers (Solo Admin) - Lista todos los clientes y sus tarjetas
router.get('/customers', requireAdmin, async (req, res) => {
  try {
    const { search = '' } = req.query;

    let query = supabaseAdmin
      .from('profiles')
      .select(`
        id,
        nombre,
        email,
        telefono,
        pet_name,
        pet_size,
        pet_avatar,
        pet_photo_url,
        member_code,
        rol,
        loyalty_cards (
          id,
          sellos_actuales,
          meta_sellos,
          total_compras,
          premios_disponibles,
          last_grass_renewal
        )
      `)
      .order('created_at', { ascending: false });

    if (search.trim()) {
      const s = search.trim();
      query = query.or(`nombre.ilike.%${s}%,telefono.ilike.%${s}%,pet_name.ilike.%${s}%,member_code.ilike.%${s}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({ customers: data });
  } catch (err) {
    console.error('Error listando clientes:', err);
    res.status(500).json({ error: 'No se pudo obtener la lista de clientes.' });
  }
});

// POST /api/loyalty/add-stamp (Solo Admin) - Suma sello y renueva medidor de pasto
router.post('/add-stamp', requireAdmin, async (req, res) => {
  try {
    const { userId, notas = 'Compra de repuesto ecológico' } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'Falta userId del cliente.' });
    }

    const { data: card, error: cardErr } = await supabaseAdmin
      .from('loyalty_cards')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (cardErr || !card) {
      return res.status(404).json({ error: 'Tarjeta de cliente no encontrada.' });
    }

    let nuevosSellos = card.sellos_actuales + 1;
    let nuevosPremios = card.premios_disponibles;
    let premioDesbloqueado = false;

    if (nuevosSellos >= card.meta_sellos) {
      nuevosSellos = 0;
      nuevosPremios += 1;
      premioDesbloqueado = true;
    }

    const now = new Date().toISOString();

    const { data: updatedCard, error: updateErr } = await supabaseAdmin
      .from('loyalty_cards')
      .update({
        sellos_actuales: nuevosSellos,
        premios_disponibles: nuevosPremios,
        total_compras: card.total_compras + 1,
        last_grass_renewal: now,
        updated_at: now
      })
      .eq('id', card.id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    await supabaseAdmin.from('stamp_history').insert({
      card_id: card.id,
      user_id: userId,
      tipo: 'sello',
      cantidad: 1,
      notas,
      created_by: req.adminUser.id
    });

    res.json({
      message: premioDesbloqueado
        ? '¡Sello agregado y premio desbloqueado!'
        : 'Sello agregado correctamente.',
      premioDesbloqueado,
      card: updatedCard
    });
  } catch (err) {
    console.error('Error sumando sello:', err);
    res.status(500).json({ error: 'No se pudo sumar el sello.' });
  }
});

// POST /api/loyalty/redeem (Solo Admin) - Canjea 1 premio disponible
router.post('/redeem', requireAdmin, async (req, res) => {
  try {
    const { userId, notas = 'Canje de repuesto gratis' } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'Falta userId del cliente.' });
    }

    const { data: card, error: cardErr } = await supabaseAdmin
      .from('loyalty_cards')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (cardErr || !card) {
      return res.status(404).json({ error: 'Tarjeta no encontrada.' });
    }

    if (card.premios_disponibles < 1) {
      return res.status(400).json({ error: 'Este cliente no tiene premios disponibles para canjear.' });
    }

    const now = new Date().toISOString();
    const { data: updatedCard, error: updateErr } = await supabaseAdmin
      .from('loyalty_cards')
      .update({
        premios_disponibles: card.premios_disponibles - 1,
        last_grass_renewal: now,
        updated_at: now
      })
      .eq('id', card.id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    await supabaseAdmin.from('stamp_history').insert({
      card_id: card.id,
      user_id: userId,
      tipo: 'canje',
      cantidad: 1,
      notas,
      created_by: req.adminUser.id
    });

    res.json({
      message: 'Premio canjeado exitosamente.',
      card: updatedCard
    });
  } catch (err) {
    console.error('Error canjeando premio:', err);
    res.status(500).json({ error: 'No se pudo canjear el premio.' });
  }
});

module.exports = router;
