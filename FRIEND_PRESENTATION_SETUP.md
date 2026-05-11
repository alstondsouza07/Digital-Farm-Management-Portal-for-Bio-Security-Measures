# FarmSecure Presentation Setup

Use this when running the project on another laptop.

## What To Send

Send the project folder as a ZIP, but do not include:

- `node_modules`
- `.env`
- `logs`

Keep these files/folders:

- `public`
- `server`
- `package.json`
- `package-lock.json`
- `README.md`
- `.env.example`
- `start-server.bat`

## One-Time Laptop Setup

1. Install Node.js LTS:

   `https://nodejs.org/`

2. Install MySQL Community Server:

   `https://dev.mysql.com/downloads/installer/`

   Choose **Developer Default**.

3. During MySQL setup:

   - Keep port as `3306`
   - Use username `root`
   - Remember the root password

## Project Setup

1. Extract the ZIP.

2. Open the project folder in VS Code.

3. Copy `.env.example` and rename the copy to `.env`.

4. Put the MySQL password in `.env`:

```env
DB_PASSWORD="your_mysql_password"
```

If the password has `#`, keep the quotes.

5. Double-click `setup-database.bat`.

6. Enter the MySQL root password when asked.

If `setup-database.bat` cannot find MySQL, open **MySQL 8.0 Command Line Client** from Start Menu and run:

```sql
source C:/path/to/project/server/db/schema.sql;
```

Use the real extracted folder path and forward slashes `/`.

7. Open PowerShell inside the project folder and run:

```powershell
npm install
```

8. Start the website:

```powershell
.\start-server.bat
```

9. Open:

```text
http://localhost:3000
```

## Demo Login

```text
Email: asha@example.com
Password: password
```

## If Something Goes Wrong

If `localhost refused to connect`, the server is not running. Run:

```powershell
.\start-server.bat
```

If registration/login fails, check:

- MySQL is running
- `.env` has the correct DB password
- `schema.sql` was imported

If `npm` is not recognized, reinstall Node.js and enable **Add to PATH**.
