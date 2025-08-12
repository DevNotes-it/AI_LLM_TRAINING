// Model Context Protocol server registrations
// This file is loaded by compatible MCP clients (e.g. GitHub Copilot, Cursor)
// to auto-register development / documentation helpers.
// Docs: https://modelcontextprotocol.io

/**
 * Suggested environment variables (add to your .env.local or shell):
 *  - CONTEXT7_API_KEY: Optional if accessing private Context7 docs
 */

module.exports = {
    servers: {
        // Context7 documentation server: enables rich, up‑to‑date library docs tool
        context7: {
            command: 'npx',
            args: ['-y', '@context7/cli', 'mcp', 'serve'],
            env: {
                // Pass through API key if defined
                CONTEXT7_API_KEY: process.env.CONTEXT7_API_KEY || '',
            },
            // Optional: restrict which orgs/projects to preload for faster startup
            // config: { preload: ['vercel/next.js', 'supabase/supabase'] }
        },
        // Mermaid server provides diagram validation / generation tools
        mermaid: {
            command: 'npx',
            args: ['-y', '@mermaid-js/mcp-server'],
        }
    }
};
