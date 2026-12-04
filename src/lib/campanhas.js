import { ler, salvar } from './storage.js'
import { auditar } from './auditoria.js'
import { ACEITES_INICIAIS, CAMPANHAS_INICIAIS, REDES, REDES_INICIAIS } from '../data/campanhas.js'

// Dados e regras do Gestor de Campanhas (Módulo 5).
// Tudo fica no LocalStorage; na primeira visita entram os exemplos.

export function listarCampanhas() {
  return ler('campanhas', CAMPANHAS_INICIAIS)
}

// Cria ou atualiza. "atualizadoEm" muda a cada edição: é o que invalida
// um aceite antigo quando o texto ou o público da campanha mudam.
export function salvarCampanha(campanha) {
  const agora = new Date().toISOString()
  const lista = listarCampanhas()
  const existe = lista.some((c) => c.id === campanha.id)
  const pronta = existe
    ? { ...campanha, atualizadoEm: agora, status: 'Pausada' } // editou: volta a pausar até novo aceite
    : { ...campanha, id: `camp-${Date.now()}`, status: 'Pausada', criadoEm: agora, atualizadoEm: agora }
  salvar('campanhas', existe ? lista.map((c) => (c.id === pronta.id ? pronta : c)) : [pronta, ...lista])
  return pronta
}

export function mudarStatus(id, status) {
  salvar(
    'campanhas',
    listarCampanhas().map((c) => (c.id === id ? { ...c, status } : c)),
  )
}

// ---------- Aceites (registro do termo de responsabilidade) ----------

export function listarAceites() {
  return ler('aceites', ACEITES_INICIAIS)
}

export function registrarAceite(campanha, usuario, auditoria) {
  const aceite = {
    id: `aceite-${Date.now()}`,
    campanhaId: campanha.id,
    campanha: campanha.nome,
    versao: campanha.atualizadoEm,
    operador: usuario.nome,
    email: usuario.email,
    parecer: auditoria.parecer,
    alertas: auditoria.alertas.length,
    data: new Date().toISOString(),
  }
  salvar('aceites', [aceite, ...listarAceites()])
  return aceite
}

// ---------- Credenciais das redes (conexão simulada) ----------
// Em produção, "conectar" abriria o login oficial da plataforma (OAuth)
// e o site guardaria só um token de acesso, nunca a senha.

export function lerRedes() {
  return ler('redes', REDES_INICIAIS)
}

export function alternarRede(id) {
  const redes = lerRedes()
  const nova = redes[id]?.conectada
    ? { conectada: false }
    : { conectada: true, conta: 'conta-demo', desde: new Date().toISOString() }
  const atualizadas = { ...redes, [id]: nova }
  salvar('redes', atualizadas)
  return atualizadas
}

// ---------- Situação de uma campanha ----------
// Junta as três condições para ir ao ar:
//   1. parecer Favorável da Auditoria (Módulo 6);
//   2. aceite do termo registrado para a versão atual da campanha;
//   3. no tráfego pago, todas as redes escolhidas conectadas.
export function situacao(campanha, aceites, redes) {
  const auditoria = auditar(campanha)
  const aceite = aceites.find((a) => a.campanhaId === campanha.id && a.versao === campanha.atualizadoEm)
  const desconectadas =
    campanha.trafego === 'Pago'
      ? campanha.redes.filter((id) => !redes[id]?.conectada).map((id) => REDES.find((r) => r.id === id).nome)
      : []

  let impedimento = null
  if (auditoria.parecer === 'Desfavorável') {
    impedimento = `Parecer desfavorável: ${auditoria.bloqueios.length} item(ns) a corrigir.`
  } else if (!aceite) {
    impedimento = 'Parecer favorável. Falta registrar o aceite na Auditoria.'
  } else if (desconectadas.length) {
    impedimento = `Conecte a conta de anúncios: ${desconectadas.join(', ')}.`
  }

  return { auditoria, aceite, impedimento, podeAtivar: impedimento === null }
}
