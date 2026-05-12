# Водич за хостирање на SportAktiv (VPS и Домен)

Овој водич ќе ви помогне да ја поставите вашата веб-страница на сопствен сервер (VPS) и да купите домен.

---

## 1. Купување Домен (Domain Name)

Доменот е адресата на вашата продавница (пр: `sportaktiv.mk`).

**Каде да купите:**
- **За .mk домени**: [MARnet](https://marnet.mk) или овластени регистрари како [Uhost](https://uhost.mk) или [Zemi.mk](https://zemi.mk).
- **За .com/.net домени**: [Namecheap](https://namecheap.com) или [Cloudflare](https://dash.cloudflare.com).

**Чекори:**
1. Пребарајте дали името е слободно.
2. Купете го и регистрирајте го на ваши податоци.
3. Ќе добиете пристап до **DNS подесувања** каде подоцна ќе го поврземе серверот.

---

## 2. Изнајмување на VPS (Virtual Private Server)

VPS е компјутер во облакот кој работи 24/7.

**Препорачани провајдери:**
- **Hetzner** (Најевтино и најбрзо во Европа) - План: CPX11 (~4-5€ месечно).
- **DigitalOcean** - План: Droplet (Basic - $6 месечно).

**Спецификации:**
- **OS**: Ubuntu 22.04 LTS или 24.04 LTS.
- **RAM**: Минимум 2GB.
- **CPU**: 1 или 2 Cores.

---

## 3. Подготовка на серверот (Технички дел)

Кога ќе го изнајмите серверот, ќе добиете **IP адреса** (пр: `123.123.123.123`).

### А. Поврзување преку SSH
Отворете го вашиот терминал и напишете:
```bash
ssh root@vashata-ip-adresa
```

### Б. Инсталација на потребни алатки
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install nodejs npm nginx git -y
sudo npm install -g pm2
```

---

## 4. Поставување на SportAktiv

### А. Клонирање на кодот
```bash
git clone https://github.com/vashiot-user/sportaktiv.git
cd sportaktiv
```

### Б. Поставување на Backend
1. Одете во `backend` директориумот.
2. Инсталирајте пакети: `npm install`.
3. Креирајте `.env` датотека со вашата база на податоци (Neon.tech или сопствена PostgreSQL).
4. Стартувајте со PM2: `pm2 start src/index.ts --name backend`.

### В. Поставување на Frontend
1. Одете во `frontend` директориумот.
2. Инсталирајте пакети: `npm install`.
3. Направете Build: `npm run build`.
4. Стартувајте со PM2: `pm2 start npm --name frontend -- start`.

---

## 5. DNS и SSL (Поврзување со доменот)

1. **DNS**: Во подесувањата на вашиот домен, додадете **A Record** која покажува кон IP адресата на серверот.
2. **Nginx**: Подесете го Nginx да го пренасочува сообраќајот од доменот кон портите 3000 (frontend) и 5000 (backend).
3. **SSL (HTTPS)**: Инсталирајте **Certbot** за бесплатна безбедност:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d vashiot-domen.mk
```

---

**Честитки! Вашата продавница е во живо.**
