function onOpen() {
  SlidesApp.getUi()
      .createMenu('Tailwind Generator')
      .addItem('Show Sidebar', 'showSidebar')
      .addToUi();
}

function showSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('sidebar')
      .setTitle('Tailwind CSS Generator');
  SlidesApp.getUi().showSidebar(html);
}

function generateHtmlFromSlides() {
  const presentation = SlidesApp.getActivePresentation();
  const slides = presentation.getSlides();
  let sections = '';

  slides.forEach(slide => {
    let slideHtml = '<section class="relative h-[540px] w-[960px]">\n'; // Assuming 16:9 aspect ratio
    const pageElements = slide.getPageElements();

    pageElements.forEach(element => {
      const elementType = element.getPageElementType();
      if (elementType === SlidesApp.PageElementType.SHAPE) {
        const shape = element.asShape();
        const left = shape.getLeft();
        const top = shape.getTop();
        const width = shape.getWidth();
        const height = shape.getHeight();
        const text = shape.getText().asString().trim();
        const title = shape.getTitle() || ''; // Use title for element naming

        let tag = 'div';
        if (title.toLowerCase() === '[title]') {
          tag = 'h1';
        } else if (title.toLowerCase() === '[sub-title]') {
          tag = 'h2';
        } else if (title.toLowerCase() === '[body]') {
          tag = 'p';
        }

        slideHtml += `<${tag} class="absolute left-[${left}px] top-[${top}px] w-[${width}px] h-[${height}px]">`;
        slideHtml += text;
        slideHtml += `</${tag}>\n`;
      }
    });

    slideHtml += '</section>\n';
    sections += slideHtml;
  });

  const navbar = `<nav class="bg-gray-800 p-4">
    <div class="container mx-auto flex justify-between items-center">
      <div class="text-white font-bold text-xl">My Website</div>
      <div>
        <a href="#" class="text-gray-300 hover:text-white px-3 py-2">Home</a>
        <a href="#" class="text-gray-300 hover:text-white px-3 py-2">About</a>
        <a href="#" class="text-gray-300 hover:text-white px-3 py-2">Contact</a>
      </div>
    </div>
  </nav>`;

  const footer = `<footer class="bg-gray-800 p-4 mt-8">
    <div class="container mx-auto text-center text-gray-300">
      &copy; 2023 My Website. All rights reserved.
    </div>
  </footer>`;

  const finalHtml = `<!DOCTYPE html>
<html>
<head>
  <title>Generated Website</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
  ${navbar}
  <main>
    ${sections}
  </main>
  ${footer}
</body>
</html>`;

  return finalHtml;
}
