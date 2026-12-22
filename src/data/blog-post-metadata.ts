export interface BlogPostMetadata {
    readonly slug: string;
    readonly title: string;
    readonly description: string;
    readonly readTime: string;
}

export const blogPosts: BlogPostMetadata[] = [
    {
        slug: "reading-list",
        title: "Reading List",
        description:
            "A living list of books and research papers I have read, with links and short summaries of my takeaways.",
        readTime: "2",
    },
    {
        slug: "how-i-use-ai-to-code",
        title: "How I Use AI to Code",
        description:
            "A practical look at how I divide coding work between GitHub Copilot and Codex, and how skills, MCP servers, subagents, and AGENTS.md shape the workflow.",
        readTime: "7",
    },
];
