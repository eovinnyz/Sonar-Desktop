# Sonar para Windows (.exe)

Programa de Windows que abre o Sonar numa janela própria, com ícone, teclas de mídia e tela cheia (F11).
Ele carrega o site `https://eovinnyz.github.io/Sonar-App/`, então **toda atualização do site chega sozinha**, sem refazer o .exe.

## Jeito 1 — sem instalar nada (GitHub Actions)
1. No GitHub, crie um repositório novo chamado **Sonar-Desktop**.
2. Envie para ele **todos os arquivos desta pasta**, incluindo a pasta oculta `.github`. Se o navegador não deixar enviar a `.github`, use o GitHub Desktop.
3. No repositório, abra a aba **Actions → Gerar .exe do Sonar → Run workflow**.
4. Espere uns 3 a 5 minutos. Ao terminar, abra a execução e baixe o artefato **Sonar-Windows**.
5. Dentro dele vêm dois arquivos: `Sonar-1.0.0-win-x64.exe` (instalador) e a versão portátil (roda sem instalar).

## Jeito 2 — no seu computador
1. Instale o Node.js (nodejs.org, versão LTS).
2. Abra o terminal nesta pasta e rode `npm install` e depois `npm run dist`.
3. Os arquivos saem na pasta `dist`. Para só testar sem gerar o .exe, use `npm start`.

## Bom saber
- **Aviso do Windows:** como o .exe não é assinado, o SmartScreen pode avisar. Clique em **Mais informações → Executar assim mesmo**.
- **Login do Google (upload do admin):** o Google costuma bloquear login dentro de janelas embutidas. Quem envia músicas deve usar o Chrome. Para ouvir, o programa funciona normalmente.
- **Sem internet:** aparece uma tela com o botão "Tentar de novo".
- **Trocar o endereço do site:** mude `SONAR_URL` no começo do `main.js`.
- **Ícone:** `build/icon.png` (512×512). Troque o arquivo para mudar o ícone.
