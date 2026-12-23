# Diem — Cenários

Histórias de uso para testar as regras antes de virarem código. Cada história diz o que acontece com as regras atuais:

- ✅ funciona como esperado
- ⚠️ gera problema e depende de uma decisão (lista no fim)

## Regras usadas

As regras dos [requisitos](requirements.md), mais as decisões registradas no fim deste documento:

- **Princípio:** o Diem é um planner, não um coach. Ele confia no usuário e descreve em vez de bloquear. As regras existem para manter o histórico coerente, não para impedir trapaça.
- **Fim do dia:** configurável em Rotina ("Meu dia termina às"), padrão 00:00.
- **Notificações:** sem botões. Tocar abre a tela Hoje. Badge no ícone com o número de atrasadas. No Android, a notificação fica fixa até a atividade ser resolvida.
- **Confirmar:** a qualquer hora do dia, inclusive antes do horário. O horário informado é editável (mesmo dia, nunca no futuro). Se ele for diferente do momento do toque, os detalhes mostram "registrado às 10:00".
- **Adiar:** só no app, de 5 a 30 min, nunca passando do fim do dia. Uma atividade de período vai para o período seguinte. O dashboard mede contra o horário original.
- **Editar só esta ocorrência:** enquanto ela estiver pendente, mesmo depois do horário.
- **Editar a regra (fato):** vale daqui para frente. A ocorrência de hoje usa o valor novo só se estiver pendente e o horário dela ainda não tiver passado.
- **Recorrente:** dá para encerrar (mantém o histórico) ou excluir (apaga tudo, com confirmação mostrando quantos registros).
- **Avulsa atrasada:** pode ser pulada ou excluída até o fim do dia dela.

---

## Remédio de horário rígido

*"Remédio X", todo dia às 08:00, tolerância de 15 min.*

**1. Toma e confirma às 08:10.**
→ Conta como "no horário" porque está dentro da tolerância. ✅

**2. Toma e confirma às 08:40.**
→ "40 min depois do planejado". ✅

**3. Toma às 08:00, mas só abre o app às 10:00.**
→ Confirma e troca o horário para 08:00. Conta como no horário, e os detalhes mostram "registrado às 10:00". ✅

**4. Esquece e só lembra às 21:00.**
→ O card continua lá como atrasado. Ela confirma às 21:00 ("13 h depois do planejado") ou pula. ✅

**5. Toma às 08:00, mas não abre o app o dia inteiro.**
→ No dia seguinte a ocorrência está "não realizada", e o passado é só leitura, então ela não consegue registrar que tomou. O histórico fica errado sem ela ter feito nada de errado. ✅ Resolvido em **D1**.

**6. Adia 3 vezes de 15 min e confirma às 08:50.**
→ O card mostra "era 08:00 · adiada 3x", e o dashboard mede contra 08:00: "50 min depois do planejado". ✅

**7. Dispensa a notificação no iOS e não abre o app.**
→ O badge continua mostrando 1 até ela resolver no app. ✅

**8. Tem uma viagem de 7 dias e não vai tomar o remédio nem fazer as outras 4 atividades.**
→ Precisa pular as ocorrências uma por uma no calendário: 5 atividades × 7 dias = 35 toques. ⚠️ Fica para depois (**D6**).

## Remédio duas vezes ao dia

*"Remédio X – manhã" às 08:00 e "Remédio X – noite" às 20:00, cadastrados como duas atividades.*

**9. O médico muda a dose da noite para as 21:00.**
→ Ela edita só "Remédio X – noite". A da manhã não muda. ✅

**10. O médico suspende o remédio.**
→ Ela encerra as duas atividades, uma de cada vez. São duas ações para uma decisão, mas o comportamento é claro. ✅

## Tratamento com data de fim

*"Antibiótico", todo dia às 07:00, de 20/11 a 30/11.*

**11. O tratamento termina.**
→ A atividade não aparece mais a partir de 01/12, e o histórico fica. ✅

**12. O médico estende o tratamento até 05/12.**
→ Ela muda o fim para 05/12, e as novas ocorrências aparecem. ✅

**13. Por engano, ela muda o início para 25/11 depois de já ter registros desde 20/11.**
→ As ocorrências de 20/11 a 24/11 deixam de pertencer à regra e o passado é reescrito. O mesmo acontece se ela colocar um fim antes de hoje. ✅ Resolvido em **D7**.

## Atividade perto da meia-noite

*"Remédio – noite", todo dia às 23:30.*

**14. Às 23:50, ela tenta adiar 15 min.**
→ A opção fica indisponível porque passaria do fim do dia. ✅

**15. Toma à 00:20 com o fim do dia em 00:00.**
→ A ocorrência de ontem fica "não realizada". ✅ É o comportamento esperado para essa configuração. A tela de períodos explica que o dia pode terminar mais tarde.

**16. Toma à 00:20 com o fim do dia em 03:00.**
→ À 00:20 ainda é "ontem" para o app, e ela confirma normalmente. ✅

**17. Quem trabalha de madrugada tem um remédio à 01:00, com o fim do dia em 03:00.**
→ A atividade aparece no fim da linha do tempo do dia anterior. É coerente com "meu dia termina às 03:00". ✅

**18. Muda o fim do dia de 00:00 para 03:00.**
→ É uma mudança de fato: vale daqui para frente e não reclassifica dias passados. ✅ Se ela muda às 00:20 de terça, ainda é segunda para o app: a segunda reabre, e o que faltava volta a ficar pendente até as 03:00.

**18b. Treina às 18:30 na terça, 22/12, com a tarde até 18:00. Em 04/01, muda o começo da noite para 19:00.**
→ O dia 22 continua com a tarde de 12:00 a 18:00 e o treino depois do período. De 04/01 em diante, a tarde vai até 19:00. ✅

## Aula semanal

*"Aula de inglês", terça e quinta às 19:00.*

**19. A aula de hoje é cancelada.**
→ Ela pula. Não conta como falha. ✅

**20. A aula de terça passa para quarta nesta semana.**
→ Reagenda para quarta. O card de terça mostra "Reagendada para quarta" e o de quarta "Reagendada de terça". ✅
→ Ainda não está definido se o reagendamento escolhe só o dia ou também o horário. ✅ Resolvido em **D8**.

**21. A aula de terça vai para quinta, que já tem aula (reposição).**
→ O app bloqueia e sugere pular a de terça. Só que reposição de aula é um caso real: são duas aulas na quinta, em horários diferentes. ✅ Resolvido em **D3**.

**22. Às 07:00, ela fica sabendo que a aula das 08:00 de hoje passou para as 20:00.**
→ Edita só esta ocorrência para 20:00, porque o horário ainda não passou. ✅

**23. Ela só fica sabendo às 09:00 (o horário de 08:00 já passou).**
→ Não pode editar a ocorrência. Só pode adiar, de 30 em 30 min. Para chegar às 20:00 seriam 24 adiamentos, e o dashboard mostraria "12 h depois do planejado" para algo que ela fez no horário certo. ✅ Resolvido em **D2**.

**24. Ela muda de curso, e a aula passa a ser segunda e quarta.**
→ Muda os dias da regra. Se hoje é terça e a aula ainda não aconteceu, a ocorrência de hoje some, porque estava pendente e antes do horário. Fica registrado no log. ✅

**25. Ela para o curso.**
→ Encerra a atividade e o histórico fica. ✅

## Academia com período

*"Academia", segunda a sexta, tarde (aviso às 14:00).*

**26. Vai às 16:00 e confirma.**
→ Está dentro do período da tarde, então conta como no horário. ✅ Ver **D9**.

**27. Só consegue ir às 19:00.**
→ Confirma. O dashboard mostra "1 h depois do período". ✅

**28. Adia a academia.**
→ Ela passa para a noite e entra no aviso das 19:00. Se ela já estiver na noite, adiar fica indisponível. ✅

**29. Tem "Academia" e "Ler" à tarde, e confirma "Academia" às 13:00.**
→ O aviso das 14:00 lista só "Ler". ✅

**30. Confirma as duas antes das 14:00.**
→ O aviso da tarde é cancelado. ✅

## Tarefa da casa

*"Limpar a casa", sábado de manhã.*

**31. Ela limpa na sexta.**
→ Não dá para confirmar uma ocorrência de dia futuro. O caminho é reagendar de sábado para hoje e depois confirmar: funciona, mas são dois passos e não é óbvio. ✅ Resolvido em **D4**.

**32. Ela limpa no sábado à tarde.**
→ Confirma, e o dashboard mostra "depois do período". ✅

## Conta a pagar (avulsa)

*"Pagar a luz", 10/12 às 09:00, não repete.*

**33. Ela paga antes, no dia 08/12.**
→ É o mesmo caso da história 31. ✅ Resolvido em **D4**.

**34. Ela cadastra com a data errada.**
→ Edita a data enquanto a tarefa está pendente. É o mesmo que reagendar. ✅

**35. Ela cadastra por engano.**
→ Ela exclui, mesmo que o horário já tenha passado, até o fim do dia da tarefa. Depois disso, a tarefa fica no histórico como não realizada. ✅

**36. Não paga no dia 10, e no dia 11 quer lembrar de novo.**
→ A tarefa de 10/12 está "não realizada" e o passado é só leitura. Ela precisa cadastrar de novo, ou usar "Duplicar" na atividade. ✅ Funciona, mas pode ser mais direto: um atalho "Lembrar de novo" no card passado, que duplica a tarefa para hoje.

## Erros de toque

**37. Confirma o card errado ("Ler" em vez de "Academia").**
→ Os requisitos não preveem desfazer. A ocorrência fica como confirmada, sem volta. ✅ Resolvido em **D5**.

**38. Pula uma atividade sem querer.**
→ É o mesmo problema da história 37. ✅ Resolvido em **D5**.

## Fila de notificações

**39. Ela tem 8 atividades com horário por dia e não abre o app por 10 dias.**
→ A fila cobre cerca de 7 dias (63 espaços). Depois disso chega o aviso "Abra o Diem para continuar recebendo seus lembretes". ✅

**40. Ela recusa a permissão de notificações.**
→ O app funciona e mostra "Lembretes desativados · Ativar". Sem permissão também não há badge. Se ela permite as notificações, mas deixa "Alarmes e lembretes" desligado no Android, a tela Hoje mostra "Lembretes podem atrasar · Ativar". ✅

**41. Ela mora em São Paulo, tem "Caminhar 07:00" e chega em Manaus na sexta, 18/12, às 20:00.**
→ Ao abrir o app em Manaus, os lembretes passam a seguir o relógio de lá: no sábado, "Caminhar" toca às 07:00 de Manaus. A tela Hoje mostra "Você está em outro fuso. Seus lembretes seguem o horário local." até ela tocar no X. Se ela voltar para São Paulo, o aviso aparece de novo. ✅

## Categorias e rótulos

**42. Renomeia "Estudos" para "Cursos".**
→ O histórico inteiro passa a mostrar "Cursos". ✅

**43. Exclui "Saúde", que tem 8 atividades.**
→ O app pergunta uma vez para qual categoria mover todas. ✅

**46. Em 20/12 exclui "Casa" e deixa as 4 atividades dela sem categoria. Uma delas, "Natação", já tinha sido encerrada em 12/12.**
→ O Resumo mostra "4 atividades sem categoria · Organizar". Ela marca "Lavar roupa" e "Faxina" e move as duas para "Pessoal". O "Por categoria" de 13 a 19/12 passa a contar "Lavar roupa" em "Pessoal". "Natação" também está na lista e pode ganhar uma categoria. ✅

## Avisar antes

**44. Tem "Reunião" às 10:00 de terça, 22/12, e quer ser avisada 5 min antes.**
→ Em "Mais opções", escolhe Avisar 5 min. O lembrete chega às 09:55: "Reunião · 10:00 (em 5 min)". Ela confirma às 10:03 e conta como no horário, porque a reunião continua às 10:00 com 15 min de tolerância. O badge só conta a reunião a partir das 10:00. ✅

**45. Deixa o celular no vibrar na mesa e vai para a cozinha.**
→ O lembrete das 09:55 só vibra, e ela não ouve. Tocar como alarme fica fora da primeira versão (ver requisitos). ⏸

---

## Decisões tomadas

**D1. Registrar depois do fim do dia (história 5)** ✅
- Num dia passado, uma ocorrência "não realizada" pode virar "confirmada" (com o horário informado) ou "pulada". Os detalhes mostram "registrado em 27/11".
- Não dá para mudar uma confirmada nem uma pulada no passado. O resto do passado continua só leitura.

**D2. Mudar o horário depois que ele passou (história 23)** ✅
- "Editar só esta ocorrência" vale enquanto ela estiver pendente, mesmo depois do horário.
- Os detalhes mostram "horário alterado às 09:00 (era 08:00)", e o dashboard usa o novo horário.
- A edição da regra continua não mexendo numa ocorrência de hoje que já passou. Para esse caso existe a edição da ocorrência, que fica registrada.

**D4. Fiz antes do dia (histórias 31 e 33)** ✅
- "Já fiz" confirma a ocorrência no **próprio dia dela**, guardando o momento real em que foi feita. Nada muda de dia.
- No calendário, o dia original mostra "Feita antes · sexta, 15:00". No dia em que foi feita, a tela Hoje mostra uma linha discreta: "Adiantada: Limpar a casa (de sábado)".
- O dashboard conta a ocorrência no dia original e descreve "1 dia antes do planejado". A notificação daquele dia é cancelada.
- Vale só para a **próxima ocorrência** de cada atividade. Para tirar várias datas da agenda, o caminho é pular ou pausar (D6).

**D5. Desfazer (histórias 37 e 38)** ✅
- Depois de confirmar ou pular, aparece por alguns segundos "Confirmada · Desfazer".
- Durante o dia, o menu da ocorrência também tem "Voltar para pendente".

**D3. Duas ocorrências da mesma atividade no mesmo dia (história 21)** ✅
- Dá para reagendar para um dia que já tem a mesma atividade, desde que o horário seja diferente (reposição de aula).
- No mesmo horário, o app bloqueia e sugere pular a de origem.

**D7. Mudar início e fim sem reescrever o passado (história 13)** ✅
- O início só muda enquanto a atividade não começou. Depois disso, ele fica fixo.
- O fim não pode ser antes de hoje. Para parar uma atividade, existe "Encerrar".

**D8. O que o reagendamento escolhe (história 20)** ✅
- Dia e horário, com o mesmo horário já preenchido.

**D9. "No horário" para atividade de período (história 26)** ✅
- Confirmada dentro do período conta como no horário. Depois do fim do período, o dashboard mostra "1 h depois do período".

## Fora da primeira versão

**D6. Pausar por vários dias (história 8)**
- "Pausar" uma atividade (ou todas) de uma data até outra, com as ocorrências do intervalo já como "puladas".
- Na primeira versão, a pessoa pula as ocorrências pelo calendário.
