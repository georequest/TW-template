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
    let slideHtml = `<section style="position: relative; height: 540px; width: 960px;">\n`;
    const pageElements = slide.getPageElements();

    pageElements.forEach(element => {
      const elementType = element.getPageElementType();
      if (elementType === SlidesApp.PageElementType.SHAPE) {
        const shape = element.asShape();
        const left = shape.getLeft();
        const top = shape.getTop();
        const width = shape.getWidth();
        const height = shape.getHeight();
        const title = shape.getTitle() || '';

        let elementStyles = `position: absolute; left: ${left}px; top: ${top}px; width: ${width}px; height: ${height}px;`;

        const fill = shape.getFill();
        // Check if getFillType method exists and if the fill is solid.
        if (fill && typeof fill.getFillType === 'function' && fill.getFillType() === SlidesApp.FillType.SOLID) {
          const solidFill = fill.getSolidFill();
          if (solidFill) {
            const color = solidFill.getColor();
            if (color && color.getColorType() === SlidesApp.ColorType.RGB) {
              elementStyles += ` background-color: ${color.asRgbColor().asHexString()};`;
            }
          }
        }

        let textContent = '';
        const textRange = shape.getText();
        if (textRange.asString().trim().length > 0) {
          const runs = textRange.getRuns();
          runs.forEach(run => {
            const text = run.asString();
            const textStyle = run.getTextStyle();

            let runStyle = '';
            const fgColor = textStyle.getForegroundColor();
            if (fgColor && fgColor.getColorType() === SlidesApp.ColorType.RGB) {
              const colorHex = fgColor.asRgbColor().asHexString();
              runStyle += `color: ${colorHex};`;
            }
            if (textStyle.isBold()) {
              runStyle += ' font-weight: bold;';
            }
            const fontSize = textStyle.getFontSize();
            if (fontSize) {
              runStyle += ` font-size: ${fontSize}px;`;
            }
            const fontFamily = textStyle.getFontFamily();
            if (fontFamily) {
              runStyle += ` font-family: '${fontFamily}';`;
            }
            textContent += `<span style="${runStyle}">${text}</span>`;
          });
        }

        let tag = 'div';
        if (title.toLowerCase() === '[title]') tag = 'h1';
        else if (title.toLowerCase() === '[sub-title]') tag = 'h2';
        else if (title.toLowerCase() === '[body]') tag = 'p';

        slideHtml += `<${tag} style="${elementStyles}">${textContent}</${tag}>\n`;
      }
    });

    slideHtml += '</section>\n';
    sections += slideHtml;
  });

  const navbar = `<nav style="background-color: #2d3748; padding: 1rem;">
    <div style="max-width: 1200px; margin: auto; display: flex; justify-content: space-between; align-items: center;">
      <div style="color: white; font-weight: bold; font-size: 1.25rem;">My Website</div>
      <div>
        <a href="#" style="color: #cbd5e0; text-decoration: none; padding: 0.5rem 0.75rem;">Home</a>
        <a href="#" style="color: #cbd5e0; text-decoration: none; padding: 0.5rem 0.75rem;">About</a>
        <a href="#" style="color: #cbd5e0; text-decoration: none; padding: 0.5rem 0.75rem;">Contact</a>
      </div>
    </div>
  </nav>`;

  const footer = `<footer style="background-color: #2d3748; padding: 1rem; margin-top: 2rem;">
    <div style="max-width: 1200px; margin: auto; text-align: center; color: #cbd5e0;">
      &copy; 2023 My Website. All rights reserved.
    </div>
  </footer>`;

  const finalHtml = `<!DOCTYPE html>
<html>
<head>
  <title>Generated Website</title>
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
