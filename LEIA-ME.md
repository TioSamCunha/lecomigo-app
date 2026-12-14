# Lê Comigo como app

Esta pasta tem o jogo pronto para sair do Claude de três jeitos:

- **web/**: o site do jogo, com ícone, tela cheia e funcionando sem internet depois da primeira abertura. É o que vira o atalho na tela de início.
- **android/**: o app de Android.
- **ios/**: o app de iPhone, para abrir no Xcode (precisa de um Mac).

Nos apps, o microfone e a voz são os do próprio celular, sem precisar do teclado. Exportar perfil abre o menu de compartilhar do celular (WhatsApp, Drive, Arquivos).

**Progresso:** cada aparelho guarda o seu. Para levar de um aparelho a outro, use Ajustes > Exportar perfil e, no outro, Importar perfil (tela dos nomes). Desinstalar o app apaga o progresso daquele aparelho, então exporte antes.

---

## 1. Atalho na tela de início (iPhone e Android)

Precisa que a pasta **web** esteja publicada num endereço (GitHub Pages ou Netlify, por exemplo). Depois:

- **iPhone:** abra o endereço no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".
- **Android:** abra no Chrome, toque nos três pontinhos e em "Instalar app" (ou "Adicionar à tela inicial").

No Chrome do Android o microfone ouve direto. No iPhone, o Safari às vezes ouve direto; se não ouvir, o jogo abre o teclado e a criança toca no microfone do teclado (o ditado precisa estar ligado em Ajustes > Geral > Teclado).

## 2. App de Android (arquivo .apk)

O arquivo pronto fica aqui (abra no celular Android): https://github.com/TioSamCunha/lecomigo-app/releases/download/android/lecomigo.apk
Ele é gerado de novo sozinho a cada mudança no projeto.

**Gerar sem instalar nada (pelo GitHub):**
1. Crie um repositório privado no GitHub e envie todo o conteúdo desta pasta.
2. Abra a aba **Actions**, escolha **Gerar app Android** e toque em **Run workflow**.
3. Em uns 5 minutos aparece **lecomigo-android** no fim da página. Baixe e descompacte: dentro está o `app-debug.apk`.

**Ou no computador, com o Android Studio:**
1. Instale o Node.js (nodejs.org) e o Android Studio.
2. No terminal, dentro desta pasta: `npm install` e depois `npx cap sync android`.
3. `npx cap open android`. No Android Studio: menu Build > Build App Bundle(s) / APK(s) > Build APK(s).

**Instalar no celular:**
1. Mande o arquivo .apk para o celular (WhatsApp, Drive ou cabo).
2. Toque no arquivo. O Android pede para permitir "instalar apps desconhecidos" para o app que abriu o arquivo; permita.
3. Na primeira vez que tocar no microfone, permita o uso.

Versões novas instalam por cima e mantêm o progresso, porque todas usam a mesma assinatura (o arquivo `android/app/lecomigo-debug.keystore`; não apague).

## 3. App de iPhone (precisa de um Mac)

1. No Mac, instale o **Xcode** (App Store) e o **Node.js** (nodejs.org).
2. Abra o Terminal, entre nesta pasta e rode: `npm install`, depois `npx cap sync ios`, depois `npx cap open ios`.
3. No Xcode, clique em **App** na lateral > aba **Signing & Capabilities** > em **Team**, escolha seu Apple ID (Add Account se não aparecer). Se reclamar do identificador, troque `br.lecomigo.familia` por outro, como `br.lecomigo.familia2`.
4. Ligue o iPhone no Mac pelo cabo, escolha o iPhone no topo do Xcode e clique em ▶︎.
5. No iPhone, na primeira vez: Ajustes > Privacidade e Segurança > **Modo de Desenvolvedor** (ligar e reiniciar) e Ajustes > Geral > **VPN e Gerenciamento de Dispositivos** > confiar no seu Apple ID.

**Conta Apple gratuita:** o app deixa de abrir depois de 7 dias; basta repetir o passo 4 (o progresso fica).
**Conta paga (US$ 99 por ano):** dá para distribuir pelo TestFlight, que dura 90 dias por versão e instala sem cabo.

---

## Quando o jogo mudar

O jogo original fica em `../lecomigo/index.html`. Para trazer as mudanças: `npm run montar-web` (precisa de Python) e depois `npx cap sync`. Em seguida, gere o app de novo como acima.
