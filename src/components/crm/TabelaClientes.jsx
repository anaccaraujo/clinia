import { dataCurta, moeda, porcento } from '../../lib/formatos.js'

const ICONE = { Alto: '▲', Médio: '◆', Baixo: '●' }
const TOM = { Alto: 'critico', Médio: 'atencao', Baixo: 'bom' }

// Tabela de clientes ativos, com o risco de cancelamento previsto.
export default function TabelaClientes({ clientes, nomeDoPacote, aoRegistrarContato }) {
  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <thead>
          <tr>
            <th>Clínica</th>
            <th>Pacote</th>
            <th className="num">Mensalidade</th>
            <th className="num">Contrato</th>
            <th className="num">Leads no mês</th>
            <th>Risco de cancelar</th>
            <th>Retenção</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((c) => (
            <tr key={c.id}>
              <td>
                <b>{c.clinica}</b>
                <br />
                <span className="tabela__apoio">{c.motivo}</span>
              </td>
              <td>{nomeDoPacote(c.pacote)}</td>
              <td className="num">{moeda(c.mensalidade)}</td>
              <td className="num">{c.mesesContrato} meses</td>
              <td className="num">
                {c.variacaoLeads >= 0 ? '+' : '−'}
                {Math.abs(c.variacaoLeads)}%
              </td>
              <td>
                <span className={`selo selo--${TOM[c.nivel]}`}>
                  {ICONE[c.nivel]} {c.nivel} ({porcento(c.risco, 0)})
                </span>
              </td>
              <td>
                {c.contatoEm ? (
                  <span className="tabela__apoio">Contato registrado em {dataCurta(c.contatoEm)}</span>
                ) : c.nivel === 'Baixo' ? (
                  <span className="tabela__apoio">Acompanhamento mensal</span>
                ) : (
                  <button type="button" className="botao-texto" onClick={() => aoRegistrarContato(c.id)}>
                    Registrar contato
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
