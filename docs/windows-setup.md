# Windows setup

Once per machine, about half an hour. Everything before the build also works on macOS or Linux: interview, spec, mock, static checks.

1. **Install the tools** in PowerShell:

   ```powershell
   winget install Git.Git
   winget install OpenJS.NodeJS.LTS
   winget install Microsoft.PowerBI
   winget install Microsoft.VisualStudioCode
   npm install -g @github/copilot
   ```

2. **Clone to a short path** such as `C:\dev\agentic-power-bi`. PBIR folders are deep, and Windows limits paths to 260 characters. Avoid OneDrive folders, because syncing collides with Desktop's file access.

3. **Install and check:**

   ```powershell
   cd C:\dev\agentic-power-bi
   npm install
   npm run doctor
   ```

4. **Check the Desktop Bridge.** In Power BI Desktop: File > Options and settings > Options > Security > Desktop Bridge. "Enable external tool access to Power BI Desktop through secure local APIs" is on by default. In a managed environment, IT can switch it off by policy. Open any report once, then run `npm run doctor` again.

5. **Start Copilot in the repository.**
   - CLI: run `copilot` and trust the folder. It reads `AGENTS.md`, `.github/skills` and `.github/mcp.json`. Check with `/skills` and `/mcp`.
   - VS Code: open the folder and start the server from `.vscode/mcp.json`. In an organization, an admin may have to allow MCP servers for Copilot.

6. **Accept the EULA of the modeling MCP server.** It blocks every other tool until you accept. Read the [EULA](https://github.com/microsoft/powerbi-modeling-mcp/blob/main/EULA.txt), then tell the agent that you accept it.

7. **Test with the example.** Open `reports/sales-performance/SalesPerformance.pbip`, press Refresh, and compare the KPI strip with the acceptance values in the spec: revenue 84,077, +13.2%, margin 46.6%, 314 orders. The data is embedded, so no database is needed.

## When something is off

| Problem | Try |
| --- | --- |
| Desktop Bridge missing in `npm run doctor` | Open Power BI Desktop with a report first, then check the option from step 4 |
| "This version of Power BI does not support the version you have provided" | Update Power BI Desktop. The project files use schema versions from CLI 0.5.0 |
| MCP server does not start | Run `npx -y @microsoft/powerbi-modeling-mcp@1.0.2 --start` in a terminal and read the message |
| Database refresh fails | File > Options and settings > Data source settings, enter the credentials again |
