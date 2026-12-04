import { useState } from 'react'
import { Link } from 'react-router-dom'
import MenuSite from '../components/MenuSite.jsx'
import AgendaSemana from '../components/AgendaSemana.jsx'
import FormularioLead from '../components/FormularioLead.jsx'
import { MODULOS } from '../data/modulos.js'
import { PACOTES, SERVICOS_AVULSOS, formatarPreco } from '../data/catalogo.js'

// Módulo 1: Home e Catálogo de Produtos e Serviços.
// Ordem da página: proposta de valor > como funciona > catálogo > CTA.

// Como o site usa HashRouter, o "#" do endereço já é usado pelas rotas.
// Por isso a rolagem até uma seção é feita por JavaScript, não por âncora.
function rolarPara(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function Home() {
  const [pacoteEscolhido, setPacoteEscolhido] = useState('crescimento')

  function escolherPacote(id) {
    setPacoteEscolhido(id)
    rolarPara('diagnostico')
  }

  return (
    <div className="site">
      <MenuSite aoVerPacotes={() => rolarPara('pacotes')} />

      <main>
        <section className="topo largura">
          <div className="topo__texto">
            <h1>Mais pacientes agendados, com marketing ético e dentro da lei.</h1>
            <p className="topo__apoio">
              A ClinIA é uma agência de marketing digital com inteligência artificial
              para clínicas e consultórios. Cuidamos do anúncio até o agendamento, e
              toda campanha passa por auditoria antes de ir ao ar.
            </p>
            <div className="topo__acoes">
              <button
                type="button"
                className="botao botao--coral"
                onClick={() => rolarPara('diagnostico')}
              >
                Pedir diagnóstico gratuito
              </button>
              <button type="button" className="link-botao" onClick={() => rolarPara('pacotes')}>
                Ver pacotes e preços
              </button>
            </div>
          </div>
          <AgendaSemana />
        </section>

        <section className="fluxo">
          <div className="largura fluxo__colunas">
            <div className="fluxo__intro">
              <h2>Cinco módulos, um fluxo só</h2>
              <p>
                Cada etapa do trabalho da agência tem um módulo no painel. Você
                acompanha tudo com o seu login.
              </p>
            </div>
            <ol className="fluxo__lista">
              {MODULOS.map((modulo) => (
                <li key={modulo.rota} className="fluxo__passo">
                  <h3>{modulo.nome}</h3>
                  <p>{modulo.resumo}</p>
                  <Link to={`/app/${modulo.rota}`}>Abrir {modulo.nomeCurto}</Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="catalogo largura" id="pacotes">
          <h2>Pacotes mensais</h2>
          <p className="catalogo__apoio">
            Sem fidelidade. Cada pacote inclui tudo do anterior.
          </p>

          <div className="catalogo__grade">
            {PACOTES.map((pacote) => (
              <article
                key={pacote.id}
                className={pacote.destaque ? 'pacote pacote--destaque' : 'pacote'}
              >
                {pacote.destaque && <p className="pacote__selo">Mais escolhido</p>}
                <h3>{pacote.nome}</h3>
                <p className="pacote__preco">
                  {formatarPreco(pacote.preco)}
                  <span> por mês</span>
                </p>
                <p className="pacote__para-quem">{pacote.paraQuem}</p>
                <ul className="pacote__itens">
                  {pacote.itens.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={pacote.destaque ? 'botao botao--coral' : 'botao botao--contorno'}
                  onClick={() => escolherPacote(pacote.id)}
                >
                  Quero o {pacote.nome}
                </button>
              </article>
            ))}
          </div>

          <div className="avulsos">
            <h3>Serviços avulsos</h3>
            <ul>
              {SERVICOS_AVULSOS.map((servico) => (
                <li key={servico.nome}>
                  <span>{servico.nome}</span>
                  <i aria-hidden="true" />
                  <b>{formatarPreco(servico.preco)}</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="diagnostico" id="diagnostico">
          <div className="largura diagnostico__colunas">
            <div>
              <h2>Peça um diagnóstico gratuito da sua clínica</h2>
              <p>
                Analisamos como sua clínica aparece no Google e no Instagram e
                mostramos onde ela perde agendamentos.
              </p>
              <ul className="diagnostico__lista">
                <li>Você recebe o diagnóstico em até 3 dias úteis.</li>
                <li>Sem compromisso de contratar.</li>
                <li>Seus dados são usados só para este contato.</li>
              </ul>
            </div>
            <FormularioLead pacoteEscolhido={pacoteEscolhido} />
          </div>
        </section>
      </main>

      <footer className="rodape">
        <div className="largura rodape__colunas">
          <p>
            <b>ClinIA</b> é um projeto acadêmico da disciplina de Marketing Digital
            (UNI-CET, Engenharia da Computação com IA, turma EC2026.2).
          </p>
          <p>Clínicas, pessoas, preços e resultados mostrados aqui são fictícios.</p>
        </div>
      </footer>
    </div>
  )
}
