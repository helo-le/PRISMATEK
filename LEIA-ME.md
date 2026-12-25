# PRISMATEK: como colocar no ar

## 1. Supabase
1. Crie um projeto em supabase.com.
2. Em **SQL Editor**, cole todo o conteúdo de `supabase.sql` e execute (uma única vez).
3. Em **Authentication > Users**, use **Add user** para criar o seu e-mail e senha (marque a confirmação automática).
4. No **SQL Editor**, libere esse e-mail como administrador (troque o e-mail):
   `insert into public.admins select id from auth.users where email = 'voce@exemplo.com';`
5. Em **Authentication**, desative o cadastro de novos usuários.
6. Copie a URL do projeto e a chave **anon** para o arquivo `config.js`.

## 2. Vercel
1. Envie os arquivos desta pasta para um repositório no GitHub.
2. Em vercel.com, escolha **Add New > Project**, importe o repositório (Framework: Other) e clique em **Deploy**.

## 3. Uso
- Link dos clientes: `https://seu-projeto.vercel.app`
- Link do administrador: `https://seu-projeto.vercel.app/admin`
- Em **Contatos**, salve o WhatsApp com 55 + DDD + número.

Os dados dos produtos são públicos para quem consulta o banco, mesmo os campos ocultos na tela. Não cadastre custos internos.
O plano gratuito do Supabase tem limites de espaço e de tamanho por arquivo; vídeos curtos são o ideal.
