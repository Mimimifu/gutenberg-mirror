# 📚 Gutenberg Mirror

Uma aplicação web moderna construída com **Next.js** para espelhar, explorar e ler obras literárias clássicas em domínio público do **Project Gutenberg**, focada em leitura fluida, carregamento sob demanda e armazenamento local no navegador.

🔗 **Demo ao vivo:** [gutenberg-mirror.vercel.app](https://vercel.app)

---

## ✨ Funcionalidades

- 📖 **Leitor Web Integrado:** Leitura limpa e sem distrações diretamente no navegador.
- ⚡ **Carregamento sob Demanda:** Acesso rápido ao acervo sem necessidade de baixar gigabytes de arquivos de uma vez.
- 💾 **Armazenamento Local (Offline-First):** Preparado para cache e persistência de livros, progresso e marcações usando **IndexedDB** no navegador do usuário.
- 🎨 **Interface Moderna:** Estilizada com **Tailwind CSS** e componentes acessíveis (**shadcn/ui**).
- 🚀 **Deploy Contínuo:** Hospedado e otimizado na **Vercel**.

---

## 🛠️ Tecnologias Utilizadas

- **[Next.js](https://nextjs.org)** (App Router)
- **[TypeScript](https://typescriptlang.org)**
- **[Tailwind CSS](https://tailwindcss.com)** & **PostCSS**
- **[shadcn/ui](https://shadcn.com)** (`components.json`)
- **[pnpm](https://pnpm.io)** (Gerenciador de pacotes)

---

## 📂 Estrutura do Projeto

```text
gutenberg-mirror/
├── app/                 # Rotas, páginas e layout da aplicação (Next.js App Router)
├── components/          # Componentes de interface reutilizáveis
├── lib/                 # Utilitários, integrações e lógica de manipulação de dados
├── public/              # Arquivos estáticos e recursos públicos
├── components.json      # Configuração dos componentes UI
├── next.config.mjs      # Configurações do Next.js
├── package.json         # Dependências e scripts do projeto
└── tsconfig.json        # Configurações do TypeScript
```

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- **Node.js** (v18 ou superior)
- **pnpm** instalado (`npm install -g pnpm`)

### Passo a passo

1. **Clone o repositório:**
   ```bash
   git clone https://github.com
   cd gutenberg-mirror
   ```

2. **Instale as dependências:**
   ```bash
   pnpm install
   ```

3. **Inicie o servidor de desenvolvimento:**
   ```bash
   pnpm dev
   ```

4. **Acesse no navegador:**
   Abra `http://localhost:3000` para visualizar o projeto rodando localmente.

---

## 🤝 Contribuição

Contribuições são muito bem-vindas! Se quiser sugerir melhorias (como novos recursos de dicionário contextual, marcadores ou suporte a novos formatos):

1. Faça um **Fork** do projeto.
2. Crie uma branch para sua funcionalidade (`git checkout -b feature/nova-funcionalidade`).
3. Faça o commit das alterações (`git commit -m 'Adiciona nova funcionalidade'`).
4. Envie para o repositório (`git push origin feature/nova-funcionalidade`).
5. Abra um **Pull Request**.

---

## 📄 Licença

Este projeto é distribuído sob licença aberta para fins educacionais e de incentivo à leitura. As obras literárias acessadas através do espelho pertencem ao **Domínio Público** via [Project Gutenberg](https://www.gutenberg.org/).
