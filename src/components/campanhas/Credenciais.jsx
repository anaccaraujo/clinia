import { REDES } from '../../data/campanhas.js'
import { dataCurta } from '../../lib/formatos.js'

// Credenciais de acesso às redes (Módulo 5).
// A conexão é SIMULADA: o botão só liga e desliga o estado. Em produção,
// "Conectar" abriria o login oficial da plataforma (OAuth) e o sistema
// guardaria apenas um token, nunca a senha do cliente.
export default function Credenciais({ redes, aoAlternar }) {
  return (
    <section className="cartao">
      <div className="cartao__topo">
        <h2>Credenciais das redes</h2>
        <p className="tabela__apoio">Conexão simulada. Nenhuma senha é guardada.</p>
      </div>
      <ul className="redes">
        {REDES.map((rede) => {
          const estado = redes[rede.id] ?? { conectada: false }
          return (
            <li key={rede.id} className="rede">
              <div>
                <b>{rede.nome}</b>
                <p className="tabela__apoio">{rede.detalhe}</p>
              </div>
              <span className={estado.conectada ? 'selo selo--bom' : 'selo selo--neutro'}>
                {estado.conectada ? `✓ Conectada desde ${dataCurta(estado.desde)}` : '○ Desconectada'}
              </span>
              <button
                type="button"
                className="botao-texto"
                aria-label={`${estado.conectada ? 'Desconectar' : 'Conectar'} ${rede.nome}`}
                onClick={() => aoAlternar(rede.id)}
              >
                {estado.conectada ? 'Desconectar' : 'Conectar'}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
