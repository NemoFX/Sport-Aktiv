# SportAktiv WP - Deployment Guide

Овој водич ќе ви помогне да ја хостирате платформата на VPS (Ubuntu/Debian) користејќif PM2 и Nginx.

## 1. Предуслови
- Инсталиран Node.js (v18+)
- Инсталиран NPM
- Инсталиран PM2 (`npm install -g pm2`)

## 2. Конфигурација на околински променливи (.env)

### Backend (`/backend/.env`)
Поставете ги следните вредности:
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="vashiot_tajn_kluch"
FRONTEND_URL="https://vashiot-domen.com"
PUBLIC_URL="https://api.vashiot-domen.com"

# Е-пошта (за верификација и лозинки)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="vashiot-email@gmail.com"
SMTP_PASS="vashata-lozinka"
```

### Frontend (`/frontend/.env.production`)
```env
NEXT_PUBLIC_API_URL="https://api.vashiot-domen.com/api"
NEXT_PUBLIC_UPLOADS_URL="https://api.vashiot-domen.com/uploads"
```

## 3. Инсталација и Градење (Build)

Од главниот директориум извршете:
```bash
# Инсталација на сите зависности
npm run install:all

# Креирање на базата и почетни податоци
cd backend
npx prisma migrate deploy
npx prisma generate
npm run seed

# Градење на апликацијата (Frontend & Backend)
cd ..
npm run build
```

## 4. Стартување со PM2

### Стартувајте го Бекендот:
```bash
cd backend
pm2 start dist/index.js --name "sportaktiv-api"
```

### Стартувајте го Фронтендот:
```bash
cd frontend
pm2 start npm --name "sportaktiv-web" -- start
```

## 5. Nginx Конфигурација (Пример)

Поставете Nginx како „reverse proxy“ за да ги поврзете домените со портите (3000 и 5000).

---

## 6. Деплојмент на aaPanel (Специјални инструкции)

Ако користите **aaPanel**, процесот е многу поедноставен преку графичкиот интерфејс.

### Чекор 1: Инсталација на потребни алатки
Во **App Store** на aaPanel инсталирајте:
- **Nginx** (било која верзија)
- **Node.js Manager** (инсталирајте ја верзијата Node 18 или понова)
- **PM2 Manager**

### Чекор 2: Подготовка на домени
Креирајте два "Website" во aaPanel:
1. `vashiot-domen.com` (за Frontend)
2. `api.vashiot-domen.com` (за Backend)

### Чекор 3: Поставување на кодот и Енв променливи
1. Прикачете го целиот проект во `/www/wwwroot/sportaktiv`.
2. Креирајте ги `.env` датотеките во `backend/` и `frontend/` како што е опишано во точка 2 погоре.

### Чекор 4: Инсталација и Build
Отворете го терминалот во aaPanel и извршете:
```bash
cd /www/wwwroot/sportaktiv
npm run install:all
npm run build
```

### Чекор 5: Конфигурација во PM2 Manager
Отворете го **PM2 Manager** и додадете ги двете апликации:

**За Бекенд (API):**
- Project name: `sportaktiv-api`
- Startup file: `/www/wwwroot/sportaktiv/backend/dist/index.js`
- Run directory: `/www/wwwroot/sportaktiv/backend`

**За Фронтенд (Web):**
- Project name: `sportaktiv-web`
- Startup file: `/www/wwwroot/sportaktiv/frontend/node_modules/.bin/next`
- Script arguments: `start`
- Run directory: `/www/wwwroot/sportaktiv/frontend`

### Чекор 6: Reverse Proxy (Многу важно)
За секој сајт во менито **Website -> Settings -> Reverse Proxy**:

1. **За Frontend сајтот:**
   - Proxy Name: `frontend`
   - Target URL: `http://127.0.0.1:3000`
2. **За Backend сајтот:**
   - Proxy Name: `backend`
   - Target URL: `http://127.0.0.1:5000`

---

## 7. Како да го импортирате проектот на серверот

Најбрзиот начин да го префрлите проектот од вашиот компјутер на VPS преку aaPanel е со ZIP датотека.

### Чекор 1: Подготовка на локалниот компјутер
1. Одете во папката на проектот на вашиот компјутер.
2. **ВАЖНО**: Избришете ги сите `node_modules` папки (и во root, и во `/backend`, и во `/frontend`) за да ја намалите големината.
3. Селектирајте ги сите датотеки и папки и направете ги во една **ZIP** датотека (напр. `sportaktiv.zip`).

### Чекор 2: Upload преку aaPanel Files
1. Одете во менито **Files** во aaPanel.
2. Оворете ја патеката `/www/wwwroot/`.
3. Кликнете на копчето **Upload** во горниот дел.
4. Изберете ја вашата `sportaktiv.zip` датотека и почекајте да се прикачи.

### Чекор 3: Екстракција (Unzip)
1. Откако ќе се прикачи, десен клик на датотеката во aaPanel Files.
2. Изберете **Unzip**.
3. Сега ќе ја имате папката со сите кодови подготвена за инсталација.

### Алтернатива: Користење на Git (Recommended)
Ако вашиот проект е на GitHub/GitLab:
1. Во менито **Website -> Node.js Project**, кога кликате **Add Project**, изберете го табот **Git**.
2. Внесете го URL-то на вашето складиште (Repository URL).
3. aaPanel автоматски ќе го повлече (clone) кодот на серверот.

---
Успешно хостирање!
