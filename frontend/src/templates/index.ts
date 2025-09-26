// src/templates/index.ts

export interface ProjectTemplate {
  id: string;
  name: string;
  data: {
    contentHtml: string;
    contentCss: string;
    contentJson: string; // GrapesJS JSON format
  };
}

export const projectTemplates: ProjectTemplate[] = [
  {
    id: "blank",
    name: "Blank Canvas",
    data: {
      contentHtml: "<body></body>",
      contentCss: "* { box-sizing: border-box; } body {margin: 0;}",
      contentJson: "{}",
    },
  },
  {
    id: "simple-landing",
    name: "Simple Landing Page",
    data: {
      contentHtml: `
        <header class="header">
          <div class="container">
            <h1>Your Awesome Website</h1>
            <p>A simple, clean, and effective landing page template.</p>
            <a href="#" class="cta-button">Get Started</a>
          </div>
        </header>
      `,
      contentCss: `
        * { box-sizing: border-box; }
        body { margin: 0; font-family: sans-serif; }
        .header { background-color: #2c3e50; color: white; padding: 60px 20px; text-align: center; }
        .container { max-width: 800px; margin: 0 auto; }
        .cta-button { display: inline-block; background-color: #3498db; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      `,
      contentJson: "{}", // We start with an empty JSON, GrapesJS will parse the HTML/CSS
    },
  },
];
