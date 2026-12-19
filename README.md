# ⚡ DevForge Tools

Suíte de utilitários web **100% client-side** e sem dependências externas, feita para agilizar tarefas recorrentes no dia a dia de desenvolvimento.

> 🔗 **Demo ao vivo (GitHub Pages):** https://josefilhomax.github.io/devforge-tools/

## ✨ Recursos

- 🎨 **Interface moderna com tema escuro e claro** (salvo automaticamente no `localStorage`)
- 🔒 **Privacidade total**: nenhum dado sai do seu navegador
- ⚡ **Zero dependências**: HTML5, CSS3 e JavaScript ES Modules puros
- 🔍 **Busca rápida por atalho (`/`)** e layout responsivo

## 🧰 Ferramentas incluídas

As ferramentas são organizadas de forma modular em `js/tools/`:
- Formatação e validação de JSON
- Testador de Expressões Regulares (Regex) com destaque em tempo real
- Decodificador JWT, Base64/URL e Gerador de Hash SHA / UUID v4

## 🚀 Como executar localmente

Como o projeto usa ES Modules, basta servir a pasta com qualquer servidor HTTP local:

```bash
# Usando Python
python -m http.server 8080

# Ou usando Node.js
npx serve .
```

Depois acesse `http://localhost:8080`.

## 🤝 Contribuindo

Contribuições são muito bem-vindas! Veja o guia em [CONTRIBUTING.md](./CONTRIBUTING.md) para sugerir novas ferramentas, reportar bugs ou enviar Pull Requests.

## 📄 Licença

Distribuído sob a licença MIT. Veja [LICENSE](./LICENSE) para mais detalhes.
