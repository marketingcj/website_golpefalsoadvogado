# Identifique o golpe

Site estático (Jekyll) com **avaliação de risco da mensagem** como página principal, blog educativo e ferramentas de prevenção. Sem consulta a bases externas: 100% autocontido no navegador.

Domínio: golpe.adv.br

## Como rodar

```bash
bundle install
bundle exec jekyll serve
```

## Estrutura

| Rota | Função |
|------|--------|
| `/` | Avaliar risco da mensagem (10 perguntas) |
| `/blog/` | Blog com busca, temas e tags |
| `/ferramentas/` | Hub das ferramentas de prevenção |
| `/exemplos/` | Exemplos de mensagens do golpe |
| `/mensagem/` | Gerador de mensagem de confirmação |
| `/checklist/` | Checklist de sinais de alerta |
| `/sobre/` | Sobre o projeto |

## Princípio

A ferramenta **não** afirma se uma mensagem é fraude ou legítima. Avalia o comportamento da abordagem e recomenda atenção. Não coleta CPF, OAB ou nome.
