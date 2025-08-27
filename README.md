# Local 2 Drive

This project provides an interface through which someone can check whether a folder is located in a google drive (shared or personal), and if not, it can sync the local drive to the remote drive

## Running Locally

### 1. Download npm

Make sure you have [Node.js](https://nodejs.org/) and npm installed on your system.

### 2. Install Dependencies

Install the required dependencies:

```bash
npm install
```

### 3. Configure the Client ID

This project does not require environment files. However, it does need a **Google Client ID**.

- If you are not part of the **Canadian Musicians Cooperative**, update the `client_id` variable inside the `gisInit` function in `google_drive.ts` with your own client ID.

### 4. Compile the TypeScript code:

```bash
npm run build
```

Alternatively, you can serve the backend locally:

```bash
npm run serve
```

The server will be available at: http://localhost:3000.

## Contributing

Before committing changes, ensure your code is properly formatted and linted.

Run the following command before submitting a pull request:

```bash
npm run format
```
