function onOpen() {
  SlidesApp.getUi()
      .createMenu('Website Generator')
      .addItem('Slides to HTML', 'showSidebar')
      .addSeparator()
      .addItem('HTML to Slide', 'showSidebar')
      .addToUi();
}

function showSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('sidebar')
      .setTitle('Website Generator');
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

// --- NEW HTML TO SLIDE LOGIC ---

function generateSlideFromHtml(htmlContent) {
  try {
    if (!htmlContent || htmlContent.trim() === '') {
      throw new Error("HTML content cannot be empty.");
    }
    const config = parseTailwindConfig(htmlContent);
    const elements = parseHtmlElements(htmlContent);

    const presentation = SlidesApp.getActivePresentation();
    const slide = presentation.appendSlide(SlidesApp.PredefinedLayout.BLANK);
    const slideWidth = presentation.getPageWidth();
    const slideHeight = presentation.getPageHeight();

    let currentY = slideHeight * 0.1;

    elements.forEach(element => {
      const style = translateClassesToStyle(element.classes, config);
      if (!element.text) return;

      const elementWidth = slideWidth * 0.8;
      const elementHeight = style.fontSize ? style.fontSize * 2.5 : 50;
      const xPosition = (slideWidth - elementWidth) / 2;

      const newShape = slide.insertTextBox(element.text, xPosition, currentY, elementWidth, elementHeight);
      const textRange = newShape.getText();

      if (style.fontSize) textRange.getTextStyle().setFontSize(style.fontSize);
      if (style.bold) textRange.getTextStyle().setBold(true);
      if (style.foregroundColor) {
        const { red, green, blue } = style.foregroundColor;
        textRange.getTextStyle().setForegroundColor(red, green, blue);
      }
       if (style.fontFamily) textRange.getTextStyle().setFontFamily(style.fontFamily);

      currentY += elementHeight + 10;
    });

    return "Successfully generated a new slide from the HTML.";
  } catch (e) {
    Logger.log("Error generating slide: " + e.message + "\nStack: " + e.stack);
    return "Error: Could not generate the slide. " + e.message;
  }
}

function parseTailwindConfig(html) {
  const configRegex = /tailwind\.config\s*=\s*({[\s\S]*?});/;
  const match = html.match(configRegex);
  if (!match || !match[1]) {
    return { theme: { extend: { colors: {}, fontFamily: {} } } };
  }
  const configStr = match[1];

  const colors = {};
  const colorsRegex = /colors\s*:\s*{([\s\S]*?)}/;
  const colorsMatch = configStr.match(colorsRegex);
  if (colorsMatch && colorsMatch[1]) {
    const colorPairsRegex = /"([^"]+)"\s*:\s*"([^"]+)"/g;
    let colorPairMatch;
    while ((colorPairMatch = colorPairsRegex.exec(colorsMatch[1])) !== null) {
      colors[colorPairMatch[1]] = colorPairMatch[2];
    }
  }

  const fontFamily = {};
  const fontRegex = /fontFamily\s*:\s*{([\s\S]*?)}/;
  const fontMatch = configStr.match(fontRegex);
  if (fontMatch && fontMatch[1]) {
      const displayFontRegex = /display\s*:\s*\["([^"]+)"/;
      const displayMatch = fontMatch[1].match(displayFontRegex);
      if (displayMatch && displayMatch[1]) {
          fontFamily.display = [displayMatch[1]];
      }
  }

  return {
    theme: {
      extend: {
        colors: colors,
        fontFamily: fontFamily,
      },
    },
  };
}

function parseHtmlElements(html) {
  const bodyRegex = /<body[^>]*>([\s\S]*?)<\/body>/;
  const bodyMatch = html.match(bodyRegex);
  if (!bodyMatch || !bodyMatch[1]) {
    throw new Error("Could not find the <body> content of the HTML.");
  }

  const content = bodyMatch[1];
  const elements = [];
  const tagRegex = /<(h1|p|div|a|span|label)[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g;
  let tagMatch;
  while ((tagMatch = tagRegex.exec(content)) !== null) {
    const text = tagMatch[3].trim().replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    if (text) {
        elements.push({ tag: tagMatch[1], classes: tagMatch[2], text: text });
    }
  }
  return elements;
}

function translateClassesToStyle(classes, config) {
    const style = {};
    const classList = classes.split(' ');

    if (config.theme && config.theme.extend && config.theme.extend.fontFamily && config.theme.extend.fontFamily.display) {
        style.fontFamily = config.theme.extend.fontFamily.display[0];
    }

    classList.forEach(cls => {
        if (cls.startsWith('text-')) {
            const sizeMap = { 'text-xs': 10, 'text-sm': 12, 'text-base': 14, 'text-lg': 16, 'text-xl': 18, 'text-2xl': 24, 'text-3xl': 30, 'text-4xl': 36 };
            if (sizeMap[cls]) style.fontSize = sizeMap[cls];

            const colorClass = cls.split('/')[0];
            const colorName = colorClass.substring(5);
            if (config.theme && config.theme.extend && config.theme.extend.colors && config.theme.extend.colors[colorName]) {
                const hex = config.theme.extend.colors[colorName];
                style.foregroundColor = hexToRgb(hex);
            }
        }
        if (cls === 'font-bold') style.bold = true;
    });
    return style;
}

function hexToRgb(hex) {
    let r = 0, g = 0, b = 0;
    // 3 digits
    if (hex.length == 4) {
        r = "0x" + hex[1] + hex[1];
        g = "0x" + hex[2] + hex[2];
        b = "0x" + hex[3] + hex[3];
    // 6 digits
    } else if (hex.length == 7) {
        r = "0x" + hex[1] + hex[2];
        g = "0x" + hex[3] + hex[4];
        b = "0x" + hex[5] + hex[6];
    }
    return { red: +r, green: +g, blue: +b };
}
