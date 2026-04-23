# Checklist de Validacao - Controle Financeiro SASV

Use esta lista sempre que quiser validar se o sistema esta pronto para uso.

## 1. Abertura da pagina

- [ ] A pagina abre normalmente em [index.html](./index.html).
- [ ] A pagina abre normalmente em `http://127.0.0.1:3000` quando a API local esta iniciada.
- [ ] O logo aparece corretamente.
- [ ] O menu lateral troca entre `Inicio`, `Socios`, `Participantes do Sitio` e `Despesas`.
- [ ] Nao aparecem erros em vermelho no console do navegador (`F12`).
- [ ] O texto de armazenamento mostra claramente se esta em `API local` ou `Modo local no navegador`.

## 2. Dashboard

- [ ] O dashboard mostra saldo, entradas, saidas, total de socios, participantes e parcelas pagas.
- [ ] O grafico aparece normalmente ou o aviso de fallback aparece sem quebrar a tela.
- [ ] O saldo muda quando eu marco parcelas como pagas.
- [ ] O saldo muda quando eu adiciono entradas extras.
- [ ] O saldo muda quando eu adiciono saidas.

## 3. Cadastro de socios

- [ ] Consigo cadastrar um socio com nome, celular e e-mail.
- [ ] O socio aparece na tabela logo apos salvar.
- [ ] Consigo editar um socio existente.
- [ ] Consigo excluir um socio existente.
- [ ] A busca de socios encontra nome, celular ou e-mail.
- [ ] O CSV de socios baixa corretamente.

## 4. Cadastro de participantes

- [ ] Consigo cadastrar um participante com valor total e numero de parcelas.
- [ ] As parcelas aparecem corretamente na tabela.
- [ ] Consigo marcar uma parcela como paga.
- [ ] Consigo estornar uma parcela paga.
- [ ] O dashboard atualiza apos marcar ou estornar pagamento.
- [ ] Consigo editar um participante.
- [ ] Consigo excluir um participante.
- [ ] O filtro por nome funciona.
- [ ] O filtro por status `Pago` e `Pendente` funciona.
- [ ] O CSV de participantes baixa corretamente.

## 5. Lancamentos de despesas e entradas

- [ ] Consigo cadastrar uma saida.
- [ ] Consigo cadastrar uma entrada extra.
- [ ] Os lancamentos aparecem na tabela com data, tipo e valor.
- [ ] Consigo editar um lancamento.
- [ ] Consigo excluir um lancamento.
- [ ] O filtro por texto funciona.
- [ ] O filtro por tipo `Entrada` e `Saida` funciona.
- [ ] O CSV de despesas baixa corretamente.

## 6. Backup e importacao

- [ ] O botao `Exportar backup JSON` gera um arquivo.
- [ ] O arquivo JSON exportado abre normalmente em editor de texto.
- [ ] O botao `Importar backup JSON` aceita um backup valido.
- [ ] Ao importar, o sistema pede confirmacao antes de substituir os dados.
- [ ] Depois da importacao, os dados aparecem corretamente na tela.
- [ ] Depois de recarregar a pagina, os dados continuam salvos.

## 6.1 API local

- [ ] O arquivo `server.js` inicia sem erro.
- [ ] O navegador abre em `http://127.0.0.1:3000`.
- [ ] O endpoint `http://127.0.0.1:3000/api/health` responde corretamente.
- [ ] O arquivo `data/storage.json` recebe as alteracoes feitas na interface.
- [ ] Ao salvar um cadastro, os dados continuam apos fechar e abrir novamente a pagina pelo `localhost`.

## 7. Relatorio por periodo

- [ ] Consigo escolher data inicial e data final.
- [ ] O sistema nao aceita data inicial maior que data final.
- [ ] O relatorio mostra recebido em parcelas, entradas extras, total de entradas, total de saidas e saldo do periodo.
- [ ] O botao `Limpar filtro` volta o relatorio para todo o historico.

## 8. Mensagens e experiencia

- [ ] Ao salvar, editar, excluir, exportar ou importar, aparece uma mensagem amigavel na tela.
- [ ] As mensagens de erro aparecem quando algum dado obrigatorio esta faltando.
- [ ] As mensagens desaparecem sozinhas depois de alguns segundos.
- [ ] A tela continua usavel em janela menor ou no celular.

## 9. Aprovacao final

- [ ] Consigo usar o sistema do inicio ao fim sem travar.
- [ ] Os numeros do painel batem com a conta manual.
- [ ] Os dados permanecem salvos apos atualizar a pagina.
- [ ] Os filtros mostram exatamente o que eu espero.
- [ ] Os arquivos exportados abrem corretamente.

## Resultado

- [ ] Aprovado para uso
- [ ] Precisa de ajustes

## Observacoes

- Data do teste:
- Navegador usado:
- Problemas encontrados:
- Ajustes desejados:
