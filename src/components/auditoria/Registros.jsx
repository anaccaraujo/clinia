// Registros de conformidade (Módulo 6):
//  1. aceites do termo de responsabilidade, dados pelo operador;
//  2. consentimentos coletados no formulário da Home (Módulo 1).
// São a "trilha de auditoria": quem autorizou o quê, e quando.

function dataHora(iso) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export default function Registros({ aceites, consentimentos }) {
  return (
    <>
      <section className="cartao">
        <div className="cartao__topo">
          <h2>Registro de aceites</h2>
          <p className="tabela__apoio">Termo de responsabilidade do operador, por campanha.</p>
        </div>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th>Data e hora</th>
                <th>Campanha</th>
                <th>Operador</th>
                <th>Parecer</th>
                <th className="num">Alertas aceitos</th>
              </tr>
            </thead>
            <tbody>
              {aceites.map((a) => (
                <tr key={a.id}>
                  <td>{dataHora(a.data)}</td>
                  <td>
                    <b>{a.campanha}</b>
                  </td>
                  <td>
                    {a.operador}
                    <br />
                    <span className="tabela__apoio">{a.email}</span>
                  </td>
                  <td>
                    <span className="selo selo--bom">✓ {a.parecer}</span>
                  </td>
                  <td className="num">{a.alertas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cartao">
        <div className="cartao__topo">
          <h2>Consentimentos coletados no site</h2>
          <p className="tabela__apoio">Vêm do formulário de diagnóstico da Home.</p>
        </div>
        {consentimentos.length === 0 ? (
          <p className="biblioteca__vazio">
            Nenhum consentimento ainda. Envie o formulário da Home para ver o registro aqui.
          </p>
        ) : (
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead>
                <tr>
                  <th>Data e hora</th>
                  <th>Titular</th>
                  <th>Texto aceito</th>
                </tr>
              </thead>
              <tbody>
                {consentimentos.map((lead) => (
                  <tr key={lead.id}>
                    <td>{dataHora(lead.consentimento.data)}</td>
                    <td>
                      <b>{lead.nome}</b>
                    </td>
                    <td>{lead.consentimento.texto}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
