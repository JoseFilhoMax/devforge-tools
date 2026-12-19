# Contribuindo para o DevForge Tools

Obrigado pelo interesse em contribuir! Cada ferramenta vive isolada dentro de `js/tools/`.

## Como adicionar uma nova ferramenta

1. Crie uma nova branch a partir da `main`:
   ```bash
   git checkout -b feat/nome-da-ferramenta
   ```
2. Crie o módulo em `js/tools/nomeDaFerramenta.js` exportando um objeto com `id`, `name`, `category`, `icon`, `description`, `keywords` e `render(container, helpers)`.
3. Registre o módulo em `js/tools/registry.js`.
4. Teste localmente no navegador e abra um **Pull Request** descrevendo a melhoria.

## Dica para colaboração

Se estiver trabalhando em par com outro desenvolvedor, inclua o trailer de coautoria no commit:
```text
Co-authored-by: Nome <email@exemplo.com>
```
