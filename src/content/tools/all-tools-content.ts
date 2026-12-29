import { videoToolContent } from "@/content/tools/video-downloaders";
import type { ToolContentData } from "@/types/tools";

const additionalToolContent: Record<string, ToolContentData> = {
  "jpg-to-pdf": {
    howToUse: [
      "Select one or more JPG, JPEG, or PNG images from your device.",
      "Reorder or remove images to set the exact page sequence.",
      "Choose your preferred page size (Fit to Image, A4, or US Letter) and margin.",
      "Click Create PDF to generate and download your document locally.",
    ],
    features: [
      { title: "Local Browser Processing", description: "Images are packaged into a PDF in your browser without server uploads." },
      { title: "Custom Page Layout", description: "Supports Fit-to-Image, A4, and US Letter sizes with optional margins." },
    ],
    useCases: [
      "Combining scanned receipts or homework pages into a single PDF.",
      "Creating portable photo portfolios or printable image packets.",
    ],
    limitations: [
      "Very large batches of high-resolution images depend on your device's available browser memory.",
    ],
    complianceNotice: "All PDF generation runs locally in your browser; your images are not uploaded or stored.",
    faqs: [
      { question: "Are my photos uploaded to a server?", answer: "No. Everything runs locally inside your browser using pdf-lib." },
      { question: "Can I mix JPG and PNG images?", answer: "Yes, both JPG/JPEG and PNG files are supported in the same PDF." },
    ],
  },
  "pdf-to-jpg": {
    howToUse: [
      "Upload a PDF file from your device.",
      "Choose the output resolution scale (Standard 1.5x or High 2x) and JPG quality.",
      "Click Convert Pages to render each page in your browser.",
      "Download individual page images or click Download All (ZIP).",
    ],
    features: [
      { title: "High-DPI Page Rendering", description: "Renders crisp JPG images from every page using PDF.js." },
      { title: "Batch ZIP Download", description: "Save all converted pages at once in a single ZIP archive." },
    ],
    useCases: [
      "Sharing PDF slides or flyers as images on messaging apps or social media.",
      "Extracting individual pages from a report for presentations.",
    ],
    limitations: ["Password-protected PDFs must be unlocked before rendering."],
    complianceNotice: "PDF pages are rendered locally in your browser and never leave your device.",
    faqs: [
      { question: "Can I convert multi-page PDFs?", answer: "Yes, all pages are rendered and can be downloaded individually or together as a ZIP." },
    ],
  },
  "merge-pdf": {
    howToUse: [
      "Select two or more PDF files from your device.",
      "Use the Up/Down buttons to arrange the files in your desired order.",
      "Click Merge PDFs to combine them into one document and download.",
    ],
    features: [
      { title: "Exact Page Order", description: "Reorder PDFs before merging so chapters and appendices align." },
      { title: "Private Client-Side Merge", description: "Files are combined in-memory in your browser." },
    ],
    useCases: [
      "Combining invoices, contracts, or resumes with cover letters.",
      "Consolidating multiple scanned PDFs into one file.",
    ],
    limitations: ["Encrypted or password-locked PDFs cannot be merged without unlocking first."],
    complianceNotice: "Merging happens locally in your browser; documents are never uploaded.",
    faqs: [
      { question: "Is there a page limit?", answer: "There is no artificial limit; performance depends only on your device memory." },
    ],
  },
  "compress-pdf": {
    howToUse: [
      "Upload the PDF file you want to shrink.",
      "Select Optimization Mode: Lossless Structure (keeps vector text sharp) or Balanced / Strong Image Compression.",
      "Click Compress PDF to view the before/after file size and download.",
    ],
    features: [
      { title: "Real Size Comparison", description: "Displays exact original size, compressed size, and percentage saved." },
      { title: "Two Compression Strategies", description: "Choose lossless object-stream packing or rasterized image compression for scan-heavy PDFs." },
    ],
    useCases: [
      "Shrinking PDFs to fit email attachment or portal upload limits.",
      "Optimizing scanned documents for faster sharing.",
    ],
    limitations: [
      "Already-compressed text-only PDFs may see minimal reduction under lossless mode; use Balanced or Strong mode for scan-heavy PDFs.",
    ],
    complianceNotice: "Compression runs locally in your browser with zero file retention.",
    faqs: [
      { question: "Which mode should I choose?", answer: "Start with Lossless Structure for text documents; use Balanced or Strong if your PDF contains large photos or scans." },
    ],
  },
  "split-pdf": {
    howToUse: [
      "Upload a PDF file to see its total page count.",
      "Choose either Extract Page Range (e.g. 1-3, 5) or Split All Pages into Separate PDFs.",
      "Click Split PDF to download the extracted PDF or ZIP archive.",
    ],
    features: [
      { title: "Flexible Range Syntax", description: "Supports comma-separated pages and ranges like 1-4, 7, 9-12." },
      { title: "Split All to ZIP", description: "Turn every page into its own PDF file in one click." },
    ],
    useCases: [
      "Extracting a single chapter or signature page from a large PDF.",
      "Separating combined invoices into individual files.",
    ],
    limitations: ["Password-protected PDFs cannot be split without unlocking first."],
    complianceNotice: "Splitting runs locally in your browser without uploading your files.",
    faqs: [
      { question: "How do I write a page range?", answer: "Use commas and hyphens, for example: 1-3, 5, 8-10." },
    ],
  },
  "word-to-pdf": {
    howToUse: [
      "Select a .docx Microsoft Word document from your device.",
      "Review the extracted document preview.",
      "Click Convert to PDF to generate and download a paginated PDF file.",
    ],
    features: [
      { title: "Client-Side DOCX Parsing", description: "Reads .docx paragraphs, headings, and lists locally using Mammoth." },
      { title: "Clean Pagination", description: "Formats text onto standard US Letter or A4 PDF pages." },
    ],
    useCases: [
      "Quickly converting text-heavy .docx drafts, notes, or letters into portable PDFs.",
    ],
    limitations: [
      "Complex desktop layouts (embedded charts, custom fonts, or floating tables) are simplified to clean text flow during browser conversion.",
    ],
    complianceNotice: "Your Word document is processed locally in your browser and never uploaded.",
    faqs: [
      { question: "Which Word format is supported?", answer: "Modern .docx files are supported. Legacy binary .doc files should be saved as .docx first." },
    ],
  },
  "pdf-to-word": {
    howToUse: [
      "Select a text-based PDF file from your device.",
      "Click Convert to Word (.docx) to extract text per page.",
      "Download the generated .docx file and open it in Microsoft Word, Google Docs, or LibreOffice.",
    ],
    features: [
      { title: "Real DOCX Output", description: "Generates a genuine .docx file with page breaks and paragraphs." },
      { title: "Zero Server Uploads", description: "Text extraction and DOCX packaging happen locally in your browser." },
    ],
    useCases: [
      "Recovering editable text from reports, articles, or contracts saved as PDF.",
    ],
    limitations: [
      "Scanned image-only PDFs without an embedded text layer require OCR and will produce empty pages.",
    ],
    complianceNotice: "PDFs are processed locally in your browser without server storage.",
    faqs: [
      { question: "Why did my scanned PDF produce little text?", answer: "Image-only scans do not contain selectable text. This tool extracts embedded PDF text layers." },
    ],
  },
  "image-compressor": {
    howToUse: [
      "Upload a JPG, PNG, or WebP image.",
      "Adjust the quality slider (10%–95%) and output format.",
      "Compare original vs. compressed size and download the optimized file.",
    ],
    features: [
      { title: "Live Size Feedback", description: "See exact byte reduction and percentage saved before downloading." },
      { title: "Format Flexibility", description: "Export as JPEG, WebP, or PNG." },
    ],
    useCases: ["Optimizing website images, blog photos, and email attachments."],
    limitations: ["Lossless PNG re-encoding may not shrink photographic PNGs; switch output to WebP or JPEG for maximum savings."],
    complianceNotice: "Image compression runs 100% locally in your browser.",
    faqs: [
      { question: "What quality setting is best for the web?", answer: "75%–85% JPEG or WebP usually offers strong size reduction with minimal visible difference." },
    ],
  },
  "image-resizer": {
    howToUse: [
      "Upload an image from your device.",
      "Enter target width or height (with Aspect Ratio Lock enabled by default) or pick a preset.",
      "Click Resize & Download to save the resized image.",
    ],
    features: [
      { title: "Aspect Ratio Lock", description: "Prevents stretching or distortion when changing width or height." },
      { title: "Common Presets", description: "Quickly resize to HD (1280x720), Full HD (1920x1080), or Square (1080x1080)." },
    ],
    useCases: ["Preparing thumbnails, profile photos, and responsive web graphics."],
    limitations: ["Upscaling small images significantly beyond their original size cannot add new detail."],
    complianceNotice: "Images are resized locally in your browser.",
    faqs: [
      { question: "Does resizing change my original file?", answer: "No, your original file stays untouched on your device." },
    ],
  },
  "png-to-jpg": {
    howToUse: [
      "Upload a PNG image.",
      "Choose a background fill color (used for transparent areas) and JPG quality.",
      "Click Convert to JPG and download.",
    ],
    features: [
      { title: "Transparency Background Fill", description: "Cleanly fills transparent PNG regions with white or a custom color." },
    ],
    useCases: ["Converting large PNG screenshots into smaller JPG files."],
    limitations: ["JPG does not support transparency; transparent pixels are filled with the selected background color."],
    complianceNotice: "Conversion runs locally in your browser.",
    faqs: [{ question: "Why does JPG need a background color?", answer: "The JPG format does not support alpha transparency, so transparent areas must be filled with a solid color." }],
  },
  "jpg-to-png": {
    howToUse: [
      "Upload a JPG or JPEG image.",
      "Click Convert to PNG and download the lossless PNG file.",
    ],
    features: [
      { title: "Lossless PNG Export", description: "Converts JPEG images into standard PNG format in one click." },
    ],
    useCases: ["Preparing graphics for editors or workflows that require PNG format."],
    limitations: ["Converting JPG to PNG does not restore detail already lost during original JPEG compression."],
    complianceNotice: "Conversion runs locally in your browser.",
    faqs: [{ question: "Why is the PNG file larger than the JPG?", answer: "PNG uses lossless compression, which preserves every pixel without JPEG artifacts." }],
  },
  "webp-to-jpg": {
    howToUse: [
      "Upload a .webp image.",
      "Adjust JPG quality if needed and click Convert to JPG.",
    ],
    features: [
      { title: "Universal Compatibility", description: "Converts modern WebP images to standard JPGs accepted everywhere." },
    ],
    useCases: ["Opening or uploading web-saved .webp images in older software."],
    limitations: ["Animated WebP files export their first frame as a static JPG."],
    complianceNotice: "Conversion runs locally in your browser.",
    faqs: [{ question: "Does this work offline once loaded?", answer: "Yes, the conversion uses your browser's built-in Canvas engine." }],
  },
  "image-background-remover": {
    howToUse: [
      "Upload an image with a solid or relatively uniform background.",
      "Click Auto-Remove from Corners, or click directly on the image to sample the background color.",
      "Adjust Tolerance and Edge Feathering sliders until the cutout looks clean, then download as transparent PNG.",
    ],
    features: [
      { title: "Click-to-Sample & Flood Fill", description: "Removes connected background pixels from edges or matching color regions." },
      { title: "Checkerboard Preview", description: "Inspect transparency clearly before downloading." },
    ],
    useCases: ["Creating transparent PNGs from logos, signatures, icons, and studio product photos."],
    limitations: [
      "Works best on solid or high-contrast backgrounds; complex outdoor scenes with similar foreground/background colors may require manual tolerance tuning.",
    ],
    complianceNotice: "All pixel processing runs locally in your browser.",
    faqs: [
      { question: "What format should I download?", answer: "Always download as PNG to preserve the transparent background." },
    ],
  },
  "image-watermark-remover": {
    howToUse: [
      "Upload your own authorized image.",
      "Use the brush tool to paint over the unwanted timestamp, date, or mark.",
      "Adjust brush size if needed, then click Clean Marked Area to blend surrounding pixels and download.",
    ],
    features: [
      { title: "Interactive Mask Brush", description: "Paint directly over the exact region you want to clean." },
      { title: "Local Diffusion Inpainting", description: "Blends surrounding pixels smoothly into the masked region without server uploads." },
    ],
    useCases: [
      "Removing camera date stamps, dust spots, or unwanted marks from your own photos.",
    ],
    limitations: [
      "Works best on small-to-medium marks over textured or uniform backgrounds; large marks over complex faces or text may show visible blurring.",
    ],
    complianceNotice:
      "Use this tool only on your own images or media you are authorized to edit. Do not remove copyright notices from third-party work.",
    faqs: [
      { question: "Can I undo or reset my brush strokes?", answer: "Yes, use Reset Mask to clear your strokes and start fresh." },
    ],
  },
  "age-calculator": {
    howToUse: [
      "Enter your date of birth.",
      "Optionally change the 'Calculate Age As Of' date (defaults to today).",
      "View your exact age breakdown, total days/weeks lived, and next birthday countdown.",
    ],
    features: [
      { title: "Exact Calendar Breakdown", description: "Accounts for leap years and varying month lengths." },
      { title: "Next Birthday Countdown", description: "Shows months and days remaining until your next birthday." },
    ],
    useCases: ["Checking exact age for forms, milestone planning, or date comparisons."],
    limitations: ["Target date must be on or after the birth date."],
    complianceNotice: "Dates are calculated locally in your browser and never stored.",
    faqs: [{ question: "Does it account for leap years?", answer: "Yes, calendar month lengths and leap years are handled accurately." }],
  },
  "percentage-calculator": {
    howToUse: [
      "Choose one of the three calculation modes: X% of Y, X is what % of Y, or Percentage Change.",
      "Enter your numbers to see the result immediately.",
    ],
    features: [
      { title: "Three Essential Modes", description: "Covers discounts, ratios, grades, and growth/decline rates." },
      { title: "Instant Results", description: "Updates as you type with clear step-by-step formulas." },
    ],
    useCases: ["Calculating sale discounts, tax amounts, test scores, and revenue growth."],
    limitations: ["Percentage change from 0 is mathematically undefined."],
    complianceNotice: "All calculations run locally in your browser.",
    faqs: [{ question: "How is percentage change calculated?", answer: "((New Value - Old Value) / |Old Value|) × 100." }],
  },
  "word-counter": {
    howToUse: [
      "Type or paste your text into the editor.",
      "Review real-time word, character, sentence, paragraph, and reading-time metrics.",
      "Check the Top Keywords panel to spot overused terms.",
    ],
    features: [
      { title: "Comprehensive Metrics", description: "Tracks words, characters (with/without spaces), sentences, paragraphs, and speaking time." },
      { title: "Quick Text Utilities", description: "Copy text, convert case, or clear extra whitespace in one click." },
    ],
    useCases: ["Meeting essay word limits, social post character caps, and SEO meta length checks."],
    limitations: ["Estimated reading time assumes an average reading speed of 200 words per minute."],
    complianceNotice: "Your text stays in your browser and is never transmitted or saved.",
    faqs: [{ question: "Are spaces included in character count?", answer: "Both 'Characters (with spaces)' and 'Characters (no spaces)' are shown." }],
  },
  "qr-code-generator": {
    howToUse: [
      "Enter a URL, plain text, email address, or Wi-Fi string.",
      "Customize foreground/background colors, size, and error correction level.",
      "Download your QR code as a crisp PNG or scalable SVG file.",
    ],
    features: [
      { title: "PNG & Vector SVG Export", description: "Download raster PNGs for web or SVGs for sharp print materials." },
      { title: "Error Correction Levels", description: "Choose L, M, Q, or H resilience." },
    ],
    useCases: ["Sharing website links, event details, Wi-Fi access, and business card URLs."],
    limitations: ["Keep high contrast between foreground and background colors so phone cameras scan reliably."],
    complianceNotice: "QR codes are generated locally in your browser with no tracking redirects.",
    faqs: [{ question: "Do these QR codes expire?", answer: "No. They encode your URL or text directly with no intermediary redirect." }],
  },
  "ai-text-humanizer": {
    howToUse: [
      "Paste your draft text into the input box.",
      "Select a tone mode (Natural, Conversational, Academic, or Concise).",
      "Click Humanize Text to smooth repetitive phrasing and copy the refined output.",
    ],
    features: [
      { title: "Cliché & Filler Cleanup", description: "Replaces overused transition phrases and stiff boilerplate with natural wording." },
      { title: "Multiple Tone Modes", description: "Adapts phrasing for everyday reading, casual tone, or concise clarity." },
    ],
    useCases: ["Polishing stiff first drafts, emails, and blog introductions before publishing."],
    limitations: ["Always review the output to ensure technical terms and names match your intended meaning."],
    complianceNotice: "Text is processed cleanly without permanent storage.",
    faqs: [{ question: "Does it preserve my original meaning?", answer: "Yes, it focuses on phrasing, rhythm, and clarity while keeping your core points intact." }],
  },
  "paraphrasing-tool": {
    howToUse: [
      "Paste the sentence or paragraph you want to reword.",
      "Choose a rewriting mode (Standard, Fluency, Formal, Simple, or Concise).",
      "Click Paraphrase Text and copy the updated version.",
    ],
    features: [
      { title: "Five Rewriting Modes", description: "Tailor vocabulary and sentence structure to your audience." },
      { title: "Side-by-Side Comparison", description: "Compare word counts and review changes before copying." },
    ],
    useCases: ["Avoiding repetition in essays, simplifying complex explanations, and polishing business writing."],
    limitations: ["Verify specialized terminology after paraphrasing."],
    complianceNotice: "Text is processed cleanly without permanent storage.",
    faqs: [{ question: "Is there a registration requirement?", answer: "No, you can paraphrase text immediately for free." }],
  },
  "rotate-pdf": {
    howToUse: [
      "Upload a PDF file to preview thumbnails of all pages.",
      "Use Rotate All or individual page buttons to turn pages 90° or 180°.",
      "Click Save & Download PDF to export the rotated document.",
    ],
    features: [
      { title: "Per-Page or Bulk Rotation", description: "Fix a single sideways scan or rotate the entire PDF at once." },
    ],
    useCases: ["Fixing upside-down or sideways scanned PDF pages."],
    limitations: ["Encrypted PDFs must be unlocked before rotating."],
    complianceNotice: "Rotation happens locally in your browser with zero file uploads.",
    faqs: [{ question: "Is the rotation permanent?", answer: "Yes, the downloaded PDF saves the updated page orientation." }],
  },
  "organize-pdf": {
    howToUse: [
      "Upload a PDF file to load page thumbnails.",
      "Move pages left or right, duplicate a page, or delete unwanted pages.",
      "Click Save Organized PDF to download the updated document.",
    ],
    features: [
      { title: "Visual Page Grid", description: "See every page thumbnail while reordering, duplicating, or removing pages." },
    ],
    useCases: ["Removing blank cover pages, reordering appendices, or duplicating templates."],
    limitations: ["Password-protected PDFs must be unlocked first."],
    complianceNotice: "All page organization runs locally in your browser.",
    faqs: [{ question: "Can I undo a deletion before saving?", answer: "Simply re-upload the original file before clicking Save if you want to start over." }],
  },
  "add-page-numbers": {
    howToUse: [
      "Select a PDF file from your device.",
      "Choose position, numbering format, starting number, and font size.",
      "Click Add Page Numbers & Download.",
    ],
    features: [
      { title: "Flexible Placement & Formats", description: "Supports 1, Page 1, 1 / N, and Page 1 of N in headers or footers." },
    ],
    useCases: ["Numbering merged reports, legal exhibits, and study packets."],
    limitations: ["Very small page margins on existing documents may overlap with footer text."],
    complianceNotice: "Page numbering runs locally in your browser.",
    faqs: [{ question: "Can I start numbering from page 5?", answer: "Yes, set Start Number to 5 (or any positive integer)." }],
  },
  "pdf-editor": {
    howToUse: [
      "Upload a PDF file to open the interactive page canvas.",
      "Choose Text, Draw, Highlight, or Whiteout from the toolbar.",
      "Click or drag on the page to add annotations, then click Save & Download PDF.",
    ],
    features: [
      { title: "Text, Draw, Highlight & Whiteout", description: "Fill forms, sign documents, highlight notes, or mask typos directly in your browser." },
    ],
    useCases: ["Signing forms, adding quick notes, or filling out non-interactive PDFs."],
    limitations: ["Existing embedded PDF text is not reflowed; use Whiteout + Text to replace short fields."],
    complianceNotice: "Editing runs locally in your browser; documents are never uploaded.",
    faqs: [{ question: "Can I edit multi-page PDFs?", answer: "Yes, use the Prev/Next buttons to annotate any page before saving." }],
  },
  "protect-pdf": {
    howToUse: [
      "Upload the PDF you want to lock.",
      "Enter and confirm an open password and choose print/copy permissions.",
      "Click Protect & Download PDF.",
    ],
    features: [
      { title: "Client-Side Encryption", description: "Adds password protection directly in your browser without sending your password to a server." },
    ],
    useCases: ["Securing financial statements, contracts, or private documents before emailing."],
    limitations: ["Pages are rendered cleanly during browser encryption, which converts vector text to high-DPI page images."],
    complianceNotice: "Encryption runs locally in your browser; we never see or store your password.",
    faqs: [{ question: "What happens if I forget the password?", answer: "Store your password safely—OmniTools cannot recover lost passwords." }],
  },
  "unlock-pdf": {
    howToUse: [
      "Upload your password-protected PDF.",
      "Enter the known password and click Unlock & Download PDF.",
    ],
    features: [
      { title: "Authorized Local Decryption", description: "Uses your known password locally in the browser to save an unencrypted copy." },
    ],
    useCases: ["Removing repetitive password prompts from your own bank statements or archives."],
    limitations: ["Requires the valid password; does not crack or bypass unknown passwords."],
    complianceNotice: "Use only on PDFs you own or are authorized to unlock with the known password.",
    faqs: [{ question: "Can this tool unlock a PDF without the password?", answer: "No. For security and legal compliance, you must supply the known password." }],
  },
  "excel-to-pdf": {
    howToUse: [
      "Upload an .xlsx, .xls, or .csv spreadsheet.",
      "Select the worksheet you want to export and preview the rows.",
      "Click Convert & Download PDF.",
    ],
    features: [
      { title: "Multi-Sheet Support", description: "Pick any worksheet from your workbook and export a formatted landscape table." },
    ],
    useCases: ["Sharing price lists, schedules, and CSV exports as read-only PDFs."],
    limitations: ["Wide sheets with more than 10 columns are truncated to fit landscape width cleanly."],
    complianceNotice: "Spreadsheets are parsed locally in your browser.",
    faqs: [{ question: "Are CSV files supported?", answer: "Yes, .xlsx, .xls, and .csv files are all supported." }],
  },
  "powerpoint-to-pdf": {
    howToUse: [
      "Select a .pptx PowerPoint file from your device.",
      "Review the detected slide count and click Convert & Download PDF.",
    ],
    features: [
      { title: "16:9 Slide Pagination", description: "Extracts slide titles and bullet text into widescreen PDF pages locally." },
    ],
    useCases: ["Creating lightweight text-focused PDF handouts from .pptx decks."],
    limitations: ["Extracts slide text and structure cleanly; complex embedded animations, charts, and custom slide graphics are omitted in browser-only mode."],
    complianceNotice: "Presentations are processed locally in your browser.",
    faqs: [{ question: "Which PowerPoint format is supported?", answer: "Modern .pptx files are supported." }],
  },
  "image-cropper": {
    howToUse: [
      "Upload a JPG, PNG, or WebP image.",
      "Choose Freeform or a fixed ratio (1:1, 16:9, 4:3, 9:16) and drag on the image to set the crop box.",
      "Click Crop Image and download the result.",
    ],
    features: [
      { title: "Aspect Ratio Presets", description: "Switch between freeform cropping and social/video ratios." },
    ],
    useCases: ["Trimming borders, framing profile photos, and preparing 16:9 thumbnails."],
    limitations: ["Outputs static JPG or PNG frames."],
    complianceNotice: "Cropping runs locally in your browser.",
    faqs: [{ question: "Does cropping reduce image quality?", answer: "No, pixels inside your selection are preserved at full native resolution." }],
  },
  "jpg-to-webp": {
    howToUse: [
      "Upload a JPG or JPEG image.",
      "Adjust the WebP quality slider and click Convert to WebP.",
    ],
    features: [
      { title: "Smaller Web Assets", description: "WebP typically produces smaller files than JPEG at equivalent visual quality." },
    ],
    useCases: ["Speeding up websites and Core Web Vitals (LCP) with WebP images."],
    limitations: ["Very old offline software may require JPG instead of WebP."],
    complianceNotice: "Conversion runs locally in your browser.",
    faqs: [{ question: "What quality works best for WebP?", answer: "75%–85% offers strong compression with crisp visuals." }],
  },
  "heic-to-jpg": {
    howToUse: [
      "Select a .heic or .heif photo from your iPhone, iPad, or computer.",
      "Adjust JPG quality if needed and click Convert to JPG.",
    ],
    features: [
      { title: "Private Browser Decoding", description: "Decodes Apple HEIC/HEIF photos locally without uploading personal photos." },
    ],
    useCases: ["Opening iPhone photos on Windows PCs or uploading to portals that require JPG."],
    limitations: ["Large 48MP HEIC photos may take a few seconds to decode in the browser."],
    complianceNotice: "Your photos stay on your device and are never uploaded.",
    faqs: [{ question: "Why won't some sites accept HEIC?", answer: "Many web forms and Windows apps still only accept JPG or PNG." }],
  },
  "svg-to-png": {
    howToUse: [
      "Upload an .svg file or paste SVG markup.",
      "Pick an output scale (1x to 4x) and transparency option, then click Convert to PNG.",
    ],
    features: [
      { title: "Crisp High-DPI Scaling", description: "Renders vector graphics cleanly at up to 4x resolution." },
    ],
    useCases: ["Exporting SVG logos and icons as PNGs for social media or documents."],
    limitations: ["External linked images inside an SVG may be blocked by browser security rules."],
    complianceNotice: "SVG rendering runs locally in your browser.",
    faqs: [{ question: "Does it preserve transparency?", answer: "Yes, keep Transparent background checked to export a transparent PNG." }],
  },
  "image-upscaler": {
    howToUse: [
      "Upload an image you want to enlarge.",
      "Select 2x, 3x, or 4x scale and adjust Edge Sharpening.",
      "Click Upscale Image and download.",
    ],
    features: [
      { title: "Interpolation + Unsharp Mask", description: "Combines high-quality bicubic scaling with edge sharpening." },
    ],
    useCases: ["Enlarging small graphics, thumbnails, and icons for print or displays."],
    limitations: ["Local sharpening enhances edges cleanly but does not invent missing photographic detail like cloud generative AI."],
    complianceNotice: "Upscaling runs locally in your browser.",
    faqs: [{ question: "What is the maximum output size?", answer: "Up to 8192×8192 pixels to stay within browser Canvas memory limits." }],
  },
  "blur-image": {
    howToUse: [
      "Upload an image.",
      "Choose Full Image Blur or Privacy Blur Brush (Selective) to paint over specific areas.",
      "Click Download Blurred Image.",
    ],
    features: [
      { title: "Full & Selective Blur", description: "Blur the entire photo or selectively obscure faces, plates, and text." },
    ],
    useCases: ["Redacting sensitive screenshots and protecting privacy before sharing."],
    limitations: ["Use high blur strength (15px+) when hiding readable text."],
    complianceNotice: "Blurring runs locally in your browser.",
    faqs: [{ question: "Can someone unblur the downloaded image?", answer: "No, the downloaded PNG/JPG permanently bakes the blurred pixels." }],
  },
  "image-to-base64": {
    howToUse: [
      "Upload any image file.",
      "Copy the Data URI, Raw Base64 string, HTML <img> tag, or CSS snippet.",
    ],
    features: [
      { title: "Four Ready-to-Use Formats", description: "Outputs Data URI, Raw Base64, HTML, and CSS snippets instantly." },
    ],
    useCases: ["Embedding small icons or logos directly into HTML emails, CSS, or JSON."],
    limitations: ["Base64 encoding increases payload size by ~33%, so it is best for small assets."],
    complianceNotice: "Encoding happens locally in your browser.",
    faqs: [{ question: "When should I use Data URIs?", answer: "For small icons, inline email assets, or single-file prototypes." }],
  },
  "image-color-picker": {
    howToUse: [
      "Upload an image.",
      "Hover or click anywhere on the image to inspect HEX, RGB, and HSL values.",
      "Click any swatch in the Dominant Palette or Picked Swatches to copy its HEX code.",
    ],
    features: [
      { title: "HEX, RGB, HSL & Dominant Palette", description: "Inspect individual pixels and automatically extract the top 6 colors." },
    ],
    useCases: ["Matching brand colors from logos, UI inspiration, and photography."],
    limitations: ["JPEG compression can introduce slight color variation between adjacent pixels."],
    complianceNotice: "Color sampling runs locally in your browser.",
    faqs: [{ question: "How do I save multiple colors?", answer: "Click anywhere on the image to add that color to your Picked Swatches list." }],
  },
  "bmi-calculator": {
    howToUse: [
      "Choose Metric (kg / cm) or Imperial (lb / ft, in).",
      "Enter your weight and height to see your BMI score and healthy weight range.",
    ],
    features: [{ title: "Metric & Imperial Support", description: "Switch units seamlessly with WHO category labels." }],
    useCases: ["Quickly checking Body Mass Index and target weight ranges."],
    limitations: ["BMI is a general screening metric and does not distinguish muscle mass from body fat."],
    complianceNotice: "Informational only; consult a healthcare professional for medical advice.",
    faqs: [{ question: "What is a normal BMI range?", answer: "Standard WHO adult guidelines define normal weight as 18.5 to 24.9." }],
  },
  "discount-calculator": {
    howToUse: [
      "Enter the original price and discount percentage.",
      "Optionally add a second stacked discount and sales tax rate.",
    ],
    features: [{ title: "Stacked Discounts & Tax", description: "Supports double discounts plus sales tax." }],
    useCases: ["Checking final checkout prices during seasonal sales."],
    limitations: ["Rounded to 2 decimal places for display."],
    complianceNotice: "All calculations run locally in your browser.",
    faqs: [{ question: "How are two discounts applied?", answer: "The second discount is applied sequentially to the already-discounted price." }],
  },
  "gpa-calculator": {
    howToUse: [
      "Enter each course's credit hours and letter grade.",
      "Click Add Course for additional classes and view your semester GPA.",
    ],
    features: [{ title: "Standard 4.0 Scale", description: "Supports A+ through F with weighted credit hours." }],
    useCases: ["Planning semester grades and checking dean's list eligibility."],
    limitations: ["Some institutions assign 4.3 for A+; check your school's grading scale."],
    complianceNotice: "Grades are calculated locally in your browser.",
    faqs: [{ question: "Are all courses weighted equally?", answer: "No, courses are weighted by their credit hours." }],
  },
  "cgpa-calculator": {
    howToUse: [
      "Select 4.0 or 10.0 scale.",
      "Enter each semester's GPA and credit hours to view your cumulative CGPA.",
    ],
    features: [{ title: "4.0 & 10.0 Scale Support", description: "Computes weighted CGPA and approximate percentage." }],
    useCases: ["Tracking cumulative academic standing across semesters."],
    limitations: ["Percentage conversion formulas vary slightly by university."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "Why do credits matter for CGPA?", answer: "Semesters with more credits carry proportionally more weight." }],
  },
  "loan-calculator": {
    howToUse: [
      "Enter the loan principal, annual interest rate, and term in years.",
      "Review monthly payment, total interest, and the first-year amortization table.",
    ],
    features: [{ title: "Amortization Preview", description: "Shows principal vs. interest breakdown for the first 12 months." }],
    useCases: ["Estimating car, personal, or mortgage loan payments."],
    limitations: ["Does not include lender origination fees or property taxes."],
    complianceNotice: "Estimates only; verify exact terms with your lender.",
    faqs: [{ question: "What formula is used?", answer: "Standard fixed-rate monthly amortization: M = P[r(1+r)^n]/[(1+r)^n-1]." }],
  },
  "salary-calculator": {
    howToUse: [
      "Enter your pay amount and select its frequency (Hourly, Daily, Weekly, Bi-Weekly, Monthly, or Annual).",
      "Optionally enter an estimated tax/deduction percentage.",
    ],
    features: [{ title: "All Pay Periods at Once", description: "Converts across 6 pay frequencies simultaneously." }],
    useCases: ["Comparing hourly job offers against annual salaries."],
    limitations: ["Assumes 52 working weeks per year."],
    complianceNotice: "Calculations run locally in your browser.",
    faqs: [{ question: "How is bi-weekly calculated?", answer: "Annual salary divided by 26 pay periods." }],
  },
  "profit-calculator": {
    howToUse: [
      "Enter cost per unit, selling price per unit, quantity, and extra expenses.",
      "View net profit, total revenue, profit margin %, and markup %.",
    ],
    features: [{ title: "Margin vs. Markup", description: "Displays both profit margin (profit/revenue) and markup (profit/cost)." }],
    useCases: ["Pricing ecommerce products and evaluating unit economics."],
    limitations: ["Does not account for income tax."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "What is the difference between margin and markup?", answer: "Margin is profit divided by revenue; markup is profit divided by cost." }],
  },
  "tax-calculator": {
    howToUse: [
      "Choose Add Tax to Net Amount or Extract Tax from Total.",
      "Enter the amount and tax percentage.",
    ],
    features: [{ title: "Forward & Reverse Tax", description: "Handles both pre-tax additions and tax-inclusive receipts." }],
    useCases: ["Creating invoices and checking VAT/GST breakdowns."],
    limitations: ["Applies a single flat rate."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How does reverse tax work?", answer: "Net = Gross / (1 + rate/100)." }],
  },
  "date-calculator": {
    howToUse: [
      "Use Days Between Dates to count total days and weekdays, or Add/Subtract Days to shift a date.",
    ],
    features: [{ title: "Weekday Counter", description: "Counts Monday–Friday business days between dates." }],
    useCases: ["Project deadlines, notice periods, and travel planning."],
    limitations: ["Weekday count does not exclude regional public holidays."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "Are both start and end dates inclusive?", answer: "It counts the exact elapsed calendar days between the two dates." }],
  },
  "time-calculator": {
    howToUse: [
      "Enter Time 1 and Time 2 in hours, minutes, and seconds.",
      "Select Add or Subtract to see the result in HH:MM:SS, minutes, and seconds.",
    ],
    features: [{ title: "Overflow Handling", description: "Automatically carries seconds and minutes into hours." }],
    useCases: ["Summing timesheets, video lengths, and workout splits."],
    limitations: ["Negative results indicate Time 2 is larger than Time 1 when subtracting."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "Can hours exceed 24?", answer: "Yes, total hours can be any non-negative integer." }],
  },
  "average-calculator": {
    howToUse: [
      "Paste numbers separated by commas, spaces, or line breaks.",
      "View Mean, Median, Mode, Sum, Count, Min/Max, Range, and Standard Deviation.",
    ],
    features: [{ title: "Complete Summary Stats", description: "Computes 8 statistical measures in real time." }],
    useCases: ["Analyzing test scores, budgets, and survey responses."],
    limitations: ["Non-numeric text tokens are ignored."],
    complianceNotice: "Data stays locally in your browser.",
    faqs: [{ question: "Which standard deviation is shown?", answer: "Population standard deviation (dividing by N)." }],
  },
  "scientific-calculator": {
    howToUse: [
      "Click buttons or type an expression directly into the display.",
      "Toggle DEG/RAD for trigonometric functions and press Enter or = to evaluate.",
    ],
    features: [{ title: "Safe Expression Parser", description: "Supports sin, cos, tan, log, ln, sqrt, powers, factorials, pi, and e." }],
    useCases: ["Homework, engineering math, and quick trigonometry."],
    limitations: ["Factorials are supported for non-negative integers up to 170."],
    complianceNotice: "Evaluated locally in your browser.",
    faqs: [{ question: "How do I switch between Degrees and Radians?", answer: "Click the DEG/RAD button in the top row." }],
  },
  "calorie-calculator": {
    howToUse: [
      "Enter sex, age, weight (kg), height (cm), and activity level.",
      "View your BMR, maintenance calories (TDEE), and weight loss/gain targets.",
    ],
    features: [{ title: "Mifflin-St Jeor Formula", description: "Industry-standard resting metabolic rate equation." }],
    useCases: ["Planning daily nutrition and fitness goals."],
    limitations: ["Individual metabolism varies; adjust based on real-world progress."],
    complianceNotice: "Informational estimate only; not medical advice.",
    faqs: [{ question: "What is TDEE?", answer: "Total Daily Energy Expenditure—your estimated daily calories burned including activity." }],
  },
  "grammar-checker": {
    howToUse: ["Paste your text into the editor.", "Review detected grammar, article, and spacing issues and click Fix or Fix All."],
    features: [{ title: "One-Click Fixes", description: "Fixes repeated words, capitalization, a/an articles, and spacing." }],
    useCases: ["Quickly proofreading emails, essays, and cover letters."],
    limitations: ["Rule-based local checks; always read through for nuanced style."],
    complianceNotice: "Your text stays in your browser.",
    faqs: [{ question: "Does it send my writing to a server?", answer: "No, all checks run locally in your browser." }],
  },
  "spell-checker": {
    howToUse: ["Paste your text.", "Click Replace on any highlighted misspelling or click Fix All."],
    features: [{ title: "Instant Typo Detection", description: "Catches 100+ common English spelling mistakes locally." }],
    useCases: ["Checking drafts and notes before publishing."],
    limitations: ["Covers common English misspellings; specialized proper nouns are preserved."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Can I fix all typos at once?", answer: "Yes, click Fix All to apply every suggested correction." }],
  },
  "sentence-rewriter": {
    howToUse: ["Paste one or more sentences.", "Select a tone and click Rewrite Sentences, then fine-tune any line."],
    features: [{ title: "Per-Sentence Editing", description: "Edit individual rewritten sentences before copying." }],
    useCases: ["Improving clarity and flow in introductions and emails."],
    limitations: ["Review technical terms after rewriting."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Can I edit the rewritten lines?", answer: "Yes, each rewritten sentence is editable inline." }],
  },
  "text-summarizer": {
    howToUse: ["Paste a multi-sentence article or report.", "Choose Short, Medium, or Detailed length and click Summarize Text."],
    features: [{ title: "Extractive Scoring", description: "Ranks sentences by keyword frequency and document position." }],
    useCases: ["Getting key points from long articles or study notes."],
    limitations: ["Extracts key existing sentences rather than generating new phrasing."],
    complianceNotice: "Summarization runs locally in your browser.",
    faqs: [{ question: "Can I get bullet points?", answer: "Yes, check the Bullet points option before summarizing." }],
  },
  "character-counter": {
    howToUse: ["Type or paste text to view live character, byte, and platform limit counts."],
    features: [{ title: "Platform Limit Bars", description: "Tracks SEO Titles, Meta Descriptions, X, Instagram, and LinkedIn caps." }],
    useCases: ["Writing social posts and SEO meta tags within exact limits."],
    limitations: ["UTF-8 byte count can exceed character count when emojis or non-ASCII scripts are used."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Does it count spaces?", answer: "Both with-spaces and without-spaces counts are displayed." }],
  },
  "case-converter": {
    howToUse: ["Paste your text.", "Click any case button (UPPERCASE, Title Case, camelCase, snake_case, etc.) and copy."],
    features: [{ title: "8 Case Formats", description: "Supports both prose cases and developer identifier cases." }],
    useCases: ["Fixing accidental Caps Lock typing and formatting variable names."],
    limitations: ["Title Case capitalizes every word boundary."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Does it work for code identifiers?", answer: "Yes, camelCase, PascalCase, snake_case, and kebab-case are built in." }],
  },
  "sentence-counter": {
    howToUse: ["Paste text to see total sentence count, average words per sentence, and per-sentence breakdown."],
    features: [{ title: "Per-Sentence Word Count", description: "Spot overly long sentences quickly." }],
    useCases: ["Improving readability in essays and blog posts."],
    limitations: ["Abbreviations ending in periods may count as sentence breaks."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "What is a good average sentence length?", answer: "14–20 words per sentence is generally easy to read on the web." }],
  },
  "remove-duplicate-lines": {
    howToUse: ["Paste a list of items (one per line).", "Adjust case sensitivity, trim, and sort options, then copy the unique lines."],
    features: [{ title: "Deduplicate & Sort", description: "Removes repeated lines while optionally sorting A–Z or Z–A." }],
    useCases: ["Cleaning email lists, keyword lists, and log exports."],
    limitations: ["Lines are split on newline characters."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Does it preserve original order?", answer: "Yes, Keep Original Order is selected by default." }],
  },
  "text-cleaner": {
    howToUse: ["Paste messy text.", "Toggle the cleanup rules you want and copy the cleaned result."],
    features: [{ title: "HTML, Space & Quote Cleanup", description: "Strips HTML tags, collapses spaces, and normalizes smart quotes." }],
    useCases: ["Cleaning text copied from PDFs or web pages."],
    limitations: ["Stripping HTML tags removes all markup structure."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Can I keep line breaks?", answer: "Uncheck 'Remove blank lines' if you want to preserve paragraph spacing." }],
  },
  "reading-time-calculator": {
    howToUse: ["Paste your article or speech script.", "View reading times at 150, 200, and 260 WPM or adjust the custom slider."],
    features: [{ title: "Reading & Speaking Speeds", description: "Includes speaking time at 130 WPM." }],
    useCases: ["Adding 'X min read' labels to blog posts and timing presentations."],
    limitations: ["Code blocks and tables may change actual reading speed."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "What is the average adult reading speed?", answer: "Roughly 200–250 words per minute for standard prose." }],
  },
  "text-to-speech": {
    howToUse: ["Enter text, pick a voice, adjust speed and pitch, and click Speak."],
    features: [{ title: "System & Browser Voices", description: "Uses your device's built-in Web Speech Synthesis voices." }],
    useCases: ["Proofreading drafts by ear and listening to articles."],
    limitations: ["Available voices depend on your operating system and browser."],
    complianceNotice: "Runs locally via your browser's Web Speech API.",
    faqs: [{ question: "Can I pause and resume?", answer: "Yes, Pause, Resume, and Stop controls appear while speaking." }],
  },
  "speech-to-text": {
    howToUse: ["Choose your language, click Start Dictation, and allow microphone access.", "Speak clearly, then copy or download your transcript as .txt."],
    features: [{ title: "Live Multi-Language Dictation", description: "Supports English, Urdu, Hindi, Arabic, Spanish, French, and German." }],
    useCases: ["Quick voice notes and hands-free drafting."],
    limitations: ["Requires a browser supporting the Web Speech Recognition API (such as Chrome or Edge)."],
    complianceNotice: "Microphone audio is handled by your browser's built-in speech engine.",
    faqs: [{ question: "Why does it ask for microphone permission?", answer: "Browser dictation requires your explicit permission to access the microphone." }],
  },
  "currency-converter": {
    howToUse: ["Enter an amount and choose source and target currencies.", "Click Swap or Refresh Rates to update."],
    features: [{ title: "Live FX Rates + Fallback", description: "Fetches live rates with 1-hour caching and reference fallback." }],
    useCases: ["Checking travel budgets and international invoices."],
    limitations: ["Bank card fees and spread may differ from mid-market rates."],
    complianceNotice: "Informational mid-market rates only.",
    faqs: [{ question: "How often are rates updated?", answer: "Live rates refresh hourly via open.er-api.com." }],
  },
  "length-converter": {
    howToUse: ["Enter a value, select From and To units, and view all equivalents below."],
    features: [{ title: "Metric & Imperial", description: "Covers mm, cm, m, km, in, ft, yd, mi, and nmi." }],
    useCases: ["DIY measurements, travel distances, and engineering."],
    limitations: ["Very large values switch to scientific notation."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many centimeters are in an inch?", answer: "1 inch equals exactly 2.54 centimeters." }],
  },
  "weight-converter": {
    howToUse: ["Enter a weight and choose From and To units."],
    features: [{ title: "All Equivalents Grid", description: "Displays mg, g, kg, t, oz, lb, and stone together." }],
    useCases: ["Shipping weights, recipes, and fitness tracking."],
    limitations: ["Uses standard avoirdupois pound and ounce definitions."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many pounds are in 1 kg?", answer: "1 kilogram is approximately 2.20462 pounds." }],
  },
  "temperature-converter": {
    howToUse: ["Enter a temperature and select Celsius, Fahrenheit, or Kelvin."],
    features: [{ title: "Three-Scale View", description: "Shows °C, °F, and K side by side." }],
    useCases: ["Weather, cooking, and science."],
    limitations: ["Absolute zero is -273.15 °C (0 K)."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "At what temperature are °C and °F equal?", answer: "-40 °C equals -40 °F." }],
  },
  "speed-converter": {
    howToUse: ["Enter a speed and pick units (km/h, mph, m/s, knots, ft/s, Mach)."],
    features: [{ title: "Road, Marine & Aviation", description: "Includes knots and Mach at sea level." }],
    useCases: ["Comparing speed limits and wind speeds."],
    limitations: ["Mach speed assumes standard sea-level conditions (340.29 m/s)."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How fast is 1 knot?", answer: "1 knot equals 1.852 km/h (about 1.151 mph)." }],
  },
  "area-converter": {
    howToUse: ["Enter an area value and select source and target units."],
    features: [{ title: "Land & Floor Area", description: "Includes sq ft, sq m, acres, hectares, and sq miles." }],
    useCases: ["Real estate listings and land surveying."],
    limitations: ["Uses international foot (0.3048 m)."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many square meters are in 1 acre?", answer: "1 acre is approximately 4,046.86 square meters." }],
  },
  "volume-converter": {
    howToUse: ["Enter a volume and choose metric or US customary units."],
    features: [{ title: "Kitchen & Bulk Units", description: "Covers mL, L, m³, tsp, tbsp, fl oz, cup, pint, quart, and gallon." }],
    useCases: ["Cooking conversions and liquid capacity."],
    limitations: ["Uses US customary cup/pint/quart/gallon definitions."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many liters are in 1 US gallon?", answer: "1 US gallon equals 3.78541 liters." }],
  },
  "time-converter": {
    howToUse: ["Enter a duration and pick units from milliseconds to years."],
    features: [{ title: "Full Range", description: "Converts ms, s, min, hr, day, week, month, and year." }],
    useCases: ["Scheduling, physics, and software timeouts."],
    limitations: ["Year uses 365.25 days; month uses 30.44 days."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many seconds are in a day?", answer: "86,400 seconds." }],
  },
  "data-storage-converter": {
    howToUse: ["Enter a storage size and choose bits, Bytes, KB–PB, or binary KiB–GiB."],
    features: [{ title: "Decimal & Binary Units", description: "Supports both 10³ (KB/MB/GB) and 2¹⁰ (KiB/MiB/GiB)." }],
    useCases: ["Disk sizing, cloud bandwidth, and file limits."],
    limitations: ["1 Byte = 8 bits."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "Why does a 1 TB drive show ~931 GiB?", answer: "Drive makers use base-10 (10¹² bytes) while OSes often report base-2 GiB (2³⁰ bytes)." }],
  },
  "energy-converter": {
    howToUse: ["Enter an energy value and select Joules, kcal, kWh, or BTU."],
    features: [{ title: "Thermal & Electrical", description: "Covers J, kJ, cal, kcal, Wh, kWh, and BTU." }],
    useCases: ["Nutrition, electricity bills, and HVAC sizing."],
    limitations: ["Uses thermochemical calorie (4.184 J)."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many kJ are in 1 kcal?", answer: "1 food Calorie (kcal) equals 4.184 kJ." }],
  },
  "pressure-converter": {
    howToUse: ["Enter a pressure value and convert between Pa, kPa, bar, PSI, atm, and mmHg."],
    features: [{ title: "Engineering & Everyday", description: "Great for tire PSI/bar and atmospheric pressure." }],
    useCases: ["Tire pressure, hydraulics, and meteorology."],
    limitations: ["Standard atmosphere = 101,325 Pa."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many PSI are in 1 bar?", answer: "1 bar is approximately 14.5038 PSI." }],
  },
  "number-system-converter": {
    howToUse: ["Select your input base (10, 2, 8, or 16) and enter a non-negative integer."],
    features: [{ title: "Arbitrary-Precision BigInt", description: "Handles huge 64-bit+ integers without rounding loss." }],
    useCases: ["Programming, networking, and computer science."],
    limitations: ["Supports non-negative integers."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "What is 255 in Hexadecimal?", answer: "FF in Base 16 (and 11111111 in Binary)." }],
  },
  "json-formatter": {
    howToUse: ["Paste JSON into the input box.", "Choose indentation (2 spaces, 4 spaces, or tab) and click Format / Prettify or Minify."],
    features: [{ title: "Key Sorting & Minification", description: "Optionally sort object keys alphabetically or minify for compact payloads." }],
    useCases: ["Debugging API responses and formatting config files."],
    limitations: ["Requires valid JSON (double-quoted keys and no trailing commas)."],
    complianceNotice: "JSON is processed locally in your browser.",
    faqs: [{ question: "Does it support sorting keys?", answer: "Yes, enable 'Sort keys A–Z' before formatting." }],
  },
  "json-validator": {
    howToUse: ["Paste JSON into the editor to validate syntax and inspect structure metrics."],
    features: [{ title: "Structure Summary", description: "Reports top-level type, key/item count, max nesting depth, and byte size." }],
    useCases: ["Verifying webhooks, package.json, and API payloads."],
    limitations: ["Standard RFC 8259 JSON syntax."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Why are trailing commas flagged?", answer: "Standard JSON does not allow trailing commas after the last property or item." }],
  },
  "html-formatter": {
    howToUse: ["Paste HTML markup.", "Select 2 or 4 spaces and click Format HTML or Minify HTML."],
    features: [{ title: "Void-Tag Aware", description: "Handles self-closing and void HTML tags cleanly." }],
    useCases: ["Cleaning up minified HTML templates for reading."],
    limitations: ["Inline script/style blocks are kept as text nodes."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Does it execute any scripts?", answer: "No, HTML is processed purely as text." }],
  },
  "css-minifier": {
    howToUse: ["Paste CSS code and click Minify CSS to strip comments and whitespace."],
    features: [{ title: "Byte Savings Readout", description: "Shows exact before and after byte sizes." }],
    useCases: ["Shrinking inline CSS snippets for production."],
    limitations: ["Does not perform vendor prefixing or dead-code elimination."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Are CSS comments removed?", answer: "Yes, /* ... */ comments are stripped." }],
  },
  "javascript-minifier": {
    howToUse: ["Paste JavaScript code and click Minify JavaScript."],
    features: [{ title: "String-Safe Minification", description: "Preserves string and template literals while removing comments and whitespace." }],
    useCases: ["Compacting small inline scripts and bookmarklets."],
    limitations: ["Does not rename variables or apply AST tree-shaking."],
    complianceNotice: "Code is processed as text locally and never executed.",
    faqs: [{ question: "Is my code executed?", answer: "No, it is processed strictly as text." }],
  },
  "base64-encoder": {
    howToUse: ["Enter text, optionally toggle URL-safe Base64, and copy the encoded output."],
    features: [{ title: "UTF-8 & URL-Safe", description: "Handles international characters and emojis cleanly." }],
    useCases: ["Encoding tokens, Basic Auth headers, and data payloads."],
    limitations: ["Base64 is encoding, not encryption."],
    complianceNotice: "Encoded locally in your browser.",
    faqs: [{ question: "What is URL-safe Base64?", answer: "It replaces + and / with - and _ so values can sit safely in URLs." }],
  },
  "base64-decoder": {
    howToUse: ["Paste a standard or URL-safe Base64 string to decode it to UTF-8 text."],
    features: [{ title: "Auto Padding & URL-Safe", description: "Automatically handles missing '=' padding and '-'/'_' characters." }],
    useCases: ["Inspecting encoded payloads and headers."],
    limitations: ["Binary non-UTF-8 payloads will show a decoding error."],
    complianceNotice: "Decoded locally in your browser.",
    faqs: [{ question: "Does it support JWT segments?", answer: "Yes, URL-safe Base64 used in JWT headers/payloads decodes cleanly." }],
  },
  "url-encoder": {
    howToUse: ["Enter a URL or query value, choose encodeURIComponent or encodeURI, and copy."],
    features: [{ title: "Component vs Full URL", description: "Switch between encoding parameter values and full URLs." }],
    useCases: ["Building query strings with spaces or special characters."],
    limitations: ["Avoid double-encoding already encoded URLs."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "When should I use encodeURIComponent?", answer: "Use it for query parameter values so characters like & and = are escaped." }],
  },
  "url-decoder": {
    howToUse: ["Paste a percent-encoded URL or query string to view the decoded text."],
    features: [{ title: "Plus-to-Space Handling", description: "Decodes both %20 and + spaces cleanly." }],
    useCases: ["Reading long analytics or redirect URLs."],
    limitations: ["Invalid % sequences trigger a syntax warning."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Are '+' signs decoded as spaces?", answer: "Yes, standard query-string '+' signs are decoded as spaces." }],
  },
  "uuid-generator": {
    howToUse: ["Set the count (1–100), choose uppercase and hyphen options, and click Generate or Copy All."],
    features: [{ title: "Web Crypto v4", description: "Uses crypto.randomUUID() for cryptographically random IDs." }],
    useCases: ["Database seed IDs, API testing, and fixture data."],
    limitations: ["Generates RFC 4122 version 4 UUIDs."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Are these UUIDs unique?", answer: "v4 UUIDs have 122 random bits, making collisions astronomically unlikely." }],
  },
  "regex-tester": {
    howToUse: ["Enter a pattern, set flags (g, i, m, s, u), and paste your test string."],
    features: [{ title: "Capture Group Inspection", description: "Lists every match index and numbered capture group." }],
    useCases: ["Validating emails, extracting log fields, and debugging patterns."],
    limitations: ["Uses JavaScript RegExp engine syntax."],
    complianceNotice: "Evaluated locally in your browser.",
    faqs: [{ question: "Which flags are supported?", answer: "g, i, m, s, u, and y." }],
  },
  "timestamp-converter": {
    howToUse: ["Enter a Unix timestamp (seconds or milliseconds) to see UTC, ISO, and local times, or pick a date to get its Unix epoch."],
    features: [{ title: "Auto Seconds/ms Detection", description: "Automatically detects 10-digit seconds vs 13-digit milliseconds." }],
    useCases: ["Debugging API timestamps, JWT exp claims, and database logs."],
    limitations: ["Local time uses your browser's system timezone."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How does it know seconds vs milliseconds?", answer: "Values above 10^11 are treated as milliseconds." }],
  },
  "meta-tag-generator": {
    howToUse: ["Fill in page title, description, canonical URL, and robots directive.", "Copy the generated HTML tags into your page's <head>."],
    features: [{ title: "Length Indicators", description: "Highlights recommended 60-char title and 160-char description lengths." }],
    useCases: ["Setting up SEO metadata for landing pages and blogs."],
    limitations: ["Search engines may still rewrite snippets based on user query."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Where do meta tags go?", answer: "Inside the <head> section of your HTML document." }],
  },
  "robots-txt-generator": {
    howToUse: ["Choose your default policy, add Allow/Disallow paths and Sitemap URL, then copy or download robots.txt."],
    features: [{ title: "Direct .txt Download", description: "Download a ready-to-upload robots.txt file for your site root." }],
    useCases: ["Blocking /admin/ or /api/ routes from crawler indexing."],
    limitations: ["robots.txt controls crawling, not security—use authentication for private routes."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Where should robots.txt be hosted?", answer: "At the root of your domain, e.g. https://example.com/robots.txt." }],
  },
  "xml-sitemap-generator": {
    howToUse: ["Paste one full URL per line.", "Set changefreq, priority, and lastmod, then copy or download sitemap.xml."],
    features: [{ title: "Standards-Compliant XML", description: "Follows the sitemaps.org 0.9 schema." }],
    useCases: ["Creating sitemaps for static sites and submitting to Google Search Console."],
    limitations: ["Single sitemap files should contain at most 50,000 URLs."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Should I include non-canonical URLs?", answer: "No, only list canonical, indexable URLs." }],
  },
  "keyword-density-checker": {
    howToUse: ["Paste your article copy.", "Switch between 1-word, 2-word, and 3-word phrases to inspect counts and percentages."],
    features: [{ title: "N-Gram Phrase Analysis", description: "Checks single words as well as 2-word and 3-word phrases." }],
    useCases: ["Avoiding accidental keyword repetition before publishing."],
    limitations: ["Density is only a rough diagnostic; write naturally for readers."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "What is an ideal keyword density?", answer: "There is no strict target—write naturally and avoid forced repetition." }],
  },
  "slug-generator": {
    howToUse: ["Enter any title or headline.", "Pick a separator and optional stop-word removal, then copy the slug."],
    features: [{ title: "Diacritic Normalization", description: "Converts accented characters cleanly into ASCII URLs." }],
    useCases: ["Creating clean, permanent URLs for blog posts and tools."],
    limitations: ["Avoid changing established slugs without adding 301 redirects."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Are hyphens better than underscores?", answer: "Search engines generally treat hyphens (-) as word separators in URLs." }],
  },
  "open-graph-generator": {
    howToUse: ["Enter og:title, og:description, og:url, and og:image.", "Preview the share card and copy the OG + Twitter meta tags."],
    features: [{ title: "OG + Twitter Card Output", description: "Generates both Open Graph and Twitter summary card tags together." }],
    useCases: ["Improving link previews when shared on LinkedIn, X, and messaging apps."],
    limitations: ["Social platforms cache link previews; use their debuggers after updating."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "What image size works best for og:image?", answer: "1200×630 pixels (1.91:1 ratio) is widely recommended." }],
  },
  "schema-generator": {
    howToUse: ["Choose Article, WebApplication, Organization, or FAQPage.", "Fill in the fields and copy the JSON-LD script."],
    features: [{ title: "Valid JSON-LD", description: "Outputs clean Schema.org <script type='application/ld+json'> markup." }],
    useCases: ["Adding structured data to articles, tools, and FAQs."],
    limitations: ["Structured data does not guarantee rich search results."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Should JSON-LD match visible page content?", answer: "Yes, always ensure structured data accurately reflects visible page content." }],
  },
  "serp-preview": {
    howToUse: ["Enter your SEO title, URL, and meta description.", "Toggle Desktop and Mobile previews to check truncation."],
    features: [{ title: "Desktop & Mobile Modes", description: "Checks common 60-char title and 160-char description thresholds." }],
    useCases: ["Optimizing page titles and descriptions for clarity before publishing."],
    limitations: ["Actual search snippets vary by query and device width."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Why did my title get truncated?", answer: "Titles longer than ~60 characters or ~580px are often truncated in search results." }],
  },
  "heading-checker": {
    howToUse: ["Paste your page's HTML markup.", "Review the H1–H6 outline and fix any missing H1 or skipped heading levels."],
    features: [{ title: "Hierarchy Warnings", description: "Flags missing H1, multiple H1s, and skipped levels like H1 → H3." }],
    useCases: ["Auditing article structure and WCAG heading accessibility."],
    limitations: ["Inspects pasted HTML markup."],
    complianceNotice: "Processed locally in your browser.",
    faqs: [{ question: "Should a page have only one H1?", answer: "Yes, one clear primary H1 per page is best practice for both SEO and accessibility." }],
  },
  "redirect-checker": {
    howToUse: ["Enter a public http:// or https:// URL.", "Click Check Redirects to trace every hop and status code."],
    features: [{ title: "Hop-by-Hop Trace", description: "Shows HTTP status (301, 302, 307, 308, 200) and Location headers up to 10 hops." }],
    useCases: ["Verifying permanent 301 redirects and spotting redirect chains."],
    limitations: ["Private/local IPs are blocked; traces up to 10 hops."],
    complianceNotice: "Enforces SSRF protection and per-IP rate limits.",
    faqs: [{ question: "What is a redirect chain?", answer: "When URL A redirects to URL B, which redirects to URL C—flattening chains to one hop improves speed." }],
  },
  "barcode-generator": {
    howToUse: ["Enter your SKU, ID, or text.", "Adjust bar width, height, and colors, then download as PNG or SVG."],
    features: [{ title: "Code 128 Standard", description: "Encodes full printable ASCII into crisp SVG and PNG barcodes." }],
    useCases: ["Inventory labels, asset tags, and shipping slips."],
    limitations: ["Supports printable ASCII characters (32–126)."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Should I download SVG or PNG?", answer: "Use SVG for sharp vector printing at any size; PNG for web or documents." }],
  },
  "password-generator": {
    howToUse: ["Choose password length (6–64) and character types.", "Click Regenerate or Copy."],
    features: [{ title: "Web Crypto Randomness", description: "Uses crypto.getRandomValues for unpredictable passwords." }],
    useCases: ["Creating unique passwords for accounts and API keys."],
    limitations: ["Store generated passwords in a trusted password manager."],
    complianceNotice: "Generated locally in your browser and never transmitted.",
    faqs: [{ question: "Are generated passwords saved anywhere?", answer: "No, they exist only in your browser tab." }],
  },
  "random-number-generator": {
    howToUse: ["Set Min, Max, and Count.", "Click Generate and copy the numbers."],
    features: [{ title: "Unique-Only Option", description: "Guarantees no duplicate numbers when enabled." }],
    useCases: ["Giveaways, sampling, and classroom activities."],
    limitations: ["Generates integers up to 200 per batch."],
    complianceNotice: "Generated locally using Web Crypto.",
    faqs: [{ question: "Is it truly random?", answer: "It uses window.crypto.getRandomValues rather than Math.random()." }],
  },
  "random-name-picker": {
    howToUse: ["Paste names (one per line), choose how many winners to pick, and click Pick Random Winner."],
    features: [{ title: "Remove Picked Option", description: "Optionally removes selected winners from the remaining pool." }],
    useCases: ["Raffles, standup order, and team assignments."],
    limitations: ["Empty lines are automatically ignored."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Can I pick multiple winners at once?", answer: "Yes, set Pick to 2 or more." }],
  },
  "countdown-timer": {
    howToUse: ["Set hours, minutes, and seconds or click a preset, then press Start."],
    features: [{ title: "Focus Presets & Chime", description: "Includes 1m, 5m, 10m, and 25m presets with a gentle audio chime." }],
    useCases: ["Pomodoro focus sessions, cooking, and presentations."],
    limitations: ["Keep the browser tab open for the audio chime to play."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Does it make a sound when finished?", answer: "Yes, a soft Web Audio chime plays when reaching 00:00:00." }],
  },
  "stopwatch": {
    howToUse: ["Click Start to begin timing.", "Click Lap to record split times or Pause/Reset."],
    features: [{ title: "Centisecond Precision & Laps", description: "Records split and total elapsed time for each lap." }],
    useCases: ["Workouts, speed tests, and cooking."],
    limitations: ["Refreshing the page resets the stopwatch."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Are lap splits calculated automatically?", answer: "Yes, each lap shows both the split duration and total elapsed time." }],
  },
  "lorem-ipsum-generator": {
    howToUse: ["Choose Paragraphs, Sentences, or Words and set the count, then copy."],
    features: [{ title: "Flexible Units", description: "Generate 1–50 paragraphs, sentences, or words." }],
    useCases: ["Wireframes, typography tests, and layout mockups."],
    limitations: ["Placeholder Latin text only."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Can I start with the classic phrase?", answer: "Yes, keep 'Start with Lorem ipsum...' checked." }],
  },
  "online-notepad": {
    howToUse: ["Type or paste notes—everything auto-saves to your browser's localStorage.", "Click Download .txt to export."],
    features: [{ title: "Auto-Save & .txt Export", description: "Persists notes across refreshes on the same device." }],
    useCases: ["Quick scratchpad notes, drafts, and meeting jottings."],
    limitations: ["Saved only in your current browser; clearing site data removes saved notes."],
    complianceNotice: "Notes are stored locally in your browser and never sent to a server.",
    faqs: [{ question: "Will my notes stay if I refresh?", answer: "Yes, they are saved in localStorage on your device." }],
  },
  "color-converter": {
    howToUse: ["Pick a color or type a HEX code to view RGB, HSL, and CMYK values.", "Click any card to copy."],
    features: [{ title: "4 Color Models", description: "Converts HEX, RGB, HSL, and CMYK simultaneously." }],
    useCases: ["CSS styling, brand guidelines, and print prep."],
    limitations: ["CMYK conversion uses standard mathematical sRGB-to-CMYK formulas without ICC print profiles."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How do I copy a color?", answer: "Click any of the HEX, RGB, HSL, or CMYK cards." }],
  },
  "lesco-bill-reader": {
    howToUse: [
      "Choose your report language: Urdu (اردو) or English.",
      "Upload a clear photo (JPG/PNG) or PDF of your LESCO / WAPDA bill, and/or enter your Units Consumed and Total Bill.",
      "Click Analyze Bill & Generate Report to view why your bill increased and download or copy the report.",
    ],
    features: [
      { title: "Groq AI Vision OCR + Slab Rules", description: "Reads uploaded LESCO bill photos/PDFs via Groq's free API when GROQ_API_KEY is configured, with instant slab-rule analysis." },
      { title: "Urdu & English Reports", description: "Generates a clear, shareable report explaining Protected (>200 units) slab jumps, Peak hours, and FPA/QTA surcharges." },
    ],
    useCases: [
      "Checking why a monthly LESCO electricity bill spiked unexpectedly.",
      "Understanding Protected vs. Unprotected slab jumps and Peak-hour charges.",
    ],
    limitations: [
      "Automatic image OCR requires GROQ_API_KEY in .env.local; manual unit entry works immediately without an API key.",
    ],
    complianceNotice: "Bill images are sent only to the Groq API for analysis when configured and are never permanently stored by OmniTools.",
    faqs: [
      { question: "How do I enable automatic bill image reading?", answer: "Get a free API key from console.groq.com and add GROQ_API_KEY=your_key to .env.local." },
      { question: "Why do bills jump sharply after 200 units?", answer: "Crossing 200 units moves a domestic consumer out of the Protected category, increasing the per-unit tariff across the slab." },
    ],
  },
  "receipt-generator": {
    howToUse: ["Enter your business and customer details.", "Add itemized products or services and tax rate.", "Click Download PDF Receipt to save your document."],
    features: [{ title: "Itemized Totals & Tax", description: "Automatic subtotal, tax, and total calculation with clean browser PDF export." }],
    useCases: ["Issuing payment receipts for services, rent, or small retail sales"],
    limitations: ["Receipts are generated client-side and are not stored on our servers."],
    complianceNotice: "Generated documents remain on your device.",
    faqs: [{ question: "Are my receipts saved online?", answer: "No, PDF generation runs locally in your browser." }],
  },
  "sign-pdf": {
    howToUse: ["Upload a PDF file from your device.", "Draw your signature on the canvas pad.", "Click anywhere on the PDF page preview to place the signature and download."],
    features: [{ title: "Local PDF Signing", description: "Smooth signature drawing pad, multi-page preview, and local pdf-lib export." }],
    useCases: ["Signing contracts, permission slips, and forms quickly"],
    limitations: ["Adds a visual ink signature rather than a cryptographic X.509 certificate."],
    complianceNotice: "Your PDF and signature never leave your browser.",
    faqs: [{ question: "Is my PDF uploaded to a server?", answer: "No, signing runs 100% locally in your browser." }],
  },
  "color-references": {
    howToUse: ["Search by color name or HEX code.", "Click any color card to copy its HEX value or named token."],
    features: [{ title: "Standard CSS Named Colors", description: "Browse HEX and RGB values with instant search filtering and one-click copy." }],
    useCases: ["Picking readable CSS named colors for prototypes and stylesheets"],
    limitations: ["Covers standard CSS named colors; use Color Converter for arbitrary HEX/HSL conversions."],
    complianceNotice: "Runs 100% locally in your browser.",
    faqs: [{ question: "Do all browsers support CSS named colors?", answer: "Yes, standard CSS color keywords are supported across all modern browsers." }],
  },
  "time-zone-converter": {
    howToUse: ["Pick a date and time and choose the source and target time zones.", "Inspect the converted result and live world clock cards."],
    features: [{ title: "IANA Time Zone Engine", description: "Accurate daylight-saving-aware conversions and live world clock overview." }],
    useCases: ["Coordinating international meetings and remote work schedules"],
    limitations: ["Uses your browser Intl.DateTimeFormat database."],
    complianceNotice: "Runs 100% locally in your browser.",
    faqs: [{ question: "Does it handle Daylight Saving Time?", answer: "Yes, IANA time zones automatically account for Daylight Saving Time on the chosen date." }],
  },
  "language-translator": {
    howToUse: ["Select source and target languages (including English and Urdu).", "Paste your text and click Translate."],
    features: [{ title: "Groq AI Translation", description: "Supports English, Urdu, Arabic, Spanish, French, German, and more with tone control." }],
    useCases: ["Translating emails, articles, and everyday messages quickly"],
    limitations: ["Requires GROQ_API_KEY configured on the server; review critical legal or medical translations manually."],
    complianceNotice: "Submitted text is sent only to the configured Groq API for translation and is not stored.",
    faqs: [{ question: "Can it translate between English and Urdu?", answer: "Yes, both English-to-Urdu and Urdu-to-English are supported." }],
  },
  "image-to-text": {
    howToUse: ["Upload a PNG, JPG, or WebP image containing text.", "Run OCR to extract the text and copy it."],
    features: [{ title: "Client-Side OCR", description: "Browser-based optical character recognition powered by Tesseract.js with zero uploads." }],
    useCases: ["Digitizing screenshots, receipts, and printed notes"],
    limitations: ["Accuracy depends on image sharpness and contrast."],
    complianceNotice: "Images are processed locally in your browser.",
    faqs: [{ question: "Are uploaded images sent to a server?", answer: "No, OCR runs locally in your browser." }],
  },
  "video-noise-cancellation": {
    howToUse: ["Select a video or audio file.", "Adjust the noise reduction strength and process to download cleaned WAV audio."],
    features: [{ title: "Web Audio Filtering", description: "Reduces background hum and hiss locally and exports clean WAV audio." }],
    useCases: ["Cleaning voice recordings from screen captures and interviews"],
    limitations: ["Exports the cleaned audio track as WAV rather than re-encoding the video container."],
    complianceNotice: "Media files are processed locally in your browser.",
    faqs: [{ question: "Why does it output WAV audio?", answer: "Browsers can filter and export uncompressed WAV audio cleanly without server-side FFmpeg." }],
  },
  "working-hours-calculator": {
    howToUse: ["Enter start time, end time, and unpaid break minutes for each workday.", "Review daily totals, weekly regular hours, overtime, and estimated pay."],
    features: [{ title: "Weekly Timesheet & Overtime", description: "Tracks 7-day shifts, unpaid breaks, overtime thresholds, and gross pay." }],
    useCases: ["Freelancers, shift workers, and managers checking weekly hours"],
    limitations: ["Overtime rules vary by jurisdiction; adjust the threshold as needed."],
    complianceNotice: "Calculations run locally in your browser.",
    faqs: [{ question: "How are breaks handled?", answer: "Unpaid break minutes are subtracted from each day's shift duration." }],
  },
  "data-visuals": {
    howToUse: ["Enter label/value pairs or CSV rows.", "Choose Bar, Line, or Pie chart and customize the accent color.", "Download the generated SVG chart."],
    features: [{ title: "Vector SVG Charts", description: "Instant switching between Bar, Line, and Pie views with crisp SVG download." }],
    useCases: ["Turning quick metrics into crisp charts without spreadsheet bloat"],
    limitations: ["Best suited for datasets up to ~25 categories."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "What format does it export?", answer: "Vector SVG, which scales cleanly at any resolution." }],
  },
  "csv-to-excel": {
    howToUse: ["Upload a .csv file or paste CSV text.", "Preview the parsed table and click Download .xlsx."],
    features: [{ title: "Direct .xlsx Export", description: "Handles quoted CSV fields cleanly and exports a standard Excel workbook." }],
    useCases: ["Opening raw CSV exports cleanly in Microsoft Excel"],
    limitations: ["Very large files (tens of megabytes) may be constrained by browser memory."],
    complianceNotice: "Files are converted locally in your browser.",
    faqs: [{ question: "Does it preserve UTF-8 characters?", answer: "Yes, UTF-8 text is written directly into the Excel workbook." }],
  },
  "csv-formatter-validator": {
    howToUse: ["Paste CSV text or upload a file.", "Check row-by-row column count validation and export formatted CSV or TSV."],
    features: [{ title: "Column Validation", description: "Detects mismatched column counts per row and converts between comma and tab delimiters." }],
    useCases: ["Debugging broken CSV imports before uploading to databases"],
    limitations: ["Processes text in browser memory."],
    complianceNotice: "Data stays locally in your browser.",
    faqs: [{ question: "What does the validator check?", answer: "It compares every row's column count against the header row and flags mismatches." }],
  },
  "invoice-generator": {
    howToUse: ["Fill in your business and client details.", "Add line items, quantities, rates, and tax.", "Download the generated PDF invoice."],
    features: [{ title: "Clean PDF Invoices", description: "Supports tax rates, notes, custom currency symbols, and zero-watermark PDF export." }],
    useCases: ["Everyday business billing without subscription software"],
    limitations: ["Invoices are not stored online; save the PDF to your device."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Is there any watermark on the PDF?", answer: "No, OmniTools adds no watermarks." }],
  },
  "plumber-invoice-generator": {
    howToUse: ["Customize plumbing business and customer details.", "Edit pre-filled call-out, parts, and labor rows.", "Download the PDF invoice."],
    features: [{ title: "Plumbing Trade Template", description: "Pre-populated plumbing service line items with instant PDF generation." }],
    useCases: ["Plumbers billing residential and commercial repair jobs"],
    limitations: ["Save the downloaded PDF for your records."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Can I add custom parts and labor rates?", answer: "Yes, every line item is fully editable." }],
  },
  "electrician-invoice-generator": {
    howToUse: ["Enter your electrical contractor details and client info.", "Adjust wiring, breaker, and labor line items.", "Download the PDF invoice."],
    features: [{ title: "Electrical Trade Template", description: "Starter electrical line items with automatic tax and total calculation." }],
    useCases: ["Electricians invoicing installations, inspections, and repairs"],
    limitations: ["Save the downloaded PDF for your records."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Can I change the currency symbol?", answer: "Yes, you can choose or enter your preferred currency." }],
  },
  "freelance-invoice-generator": {
    howToUse: ["Add your freelancer details and client billing info.", "List hourly work or project milestones.", "Export a clean PDF invoice."],
    features: [{ title: "Freelance Billing Layout", description: "Structured for deliverables and hourly rates with zero-watermark PDF export." }],
    useCases: ["Designers, developers, and writers billing clients"],
    limitations: ["Invoices are generated client-side and not persisted remotely."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Can I include payment terms?", answer: "Yes, use the Notes / Terms field before exporting." }],
  },
  "contractor-invoice-generator": {
    howToUse: ["Enter contractor and project site details.", "Edit material, equipment, and labor rows.", "Download the PDF invoice."],
    features: [{ title: "Construction & Trade Layout", description: "Covers materials, equipment, and labor with instant PDF export." }],
    useCases: ["General contractors billing renovation and site work"],
    limitations: ["Save the downloaded PDF for your records."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Can I add multiple line items?", answer: "Yes, add as many rows as needed." }],
  },
  "consulting-invoice-generator": {
    howToUse: ["Enter consulting firm and client details.", "Edit advisory retainer or workshop line items.", "Download the PDF invoice."],
    features: [{ title: "Advisory & Retainer Layout", description: "Structured for retainers and consulting hours with instant PDF export." }],
    useCases: ["Consultants and agencies billing monthly retainers"],
    limitations: ["Save the downloaded PDF for your records."],
    complianceNotice: "Generated locally in your browser.",
    faqs: [{ question: "Does it calculate tax automatically?", answer: "Yes, set your tax percentage and totals update automatically." }],
  },
  "css-button-generator": {
    howToUse: ["Adjust padding, colors, font size, and border radius.", "Copy the generated CSS snippet."],
    features: [{ title: "Live Button Preview", description: "Interactive controls with hover styling and copy-ready CSS output." }],
    useCases: ["Prototyping UI buttons rapidly"],
    limitations: ["Generates standard CSS classes."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Does the CSS include hover states?", answer: "Yes, hover styling is included in the generated snippet." }],
  },
  "css-card-generator": {
    howToUse: ["Configure padding, border radius, border color, and shadow.", "Copy the generated card CSS."],
    features: [{ title: "Live Card Preview", description: "Configure borders, radius, padding, and shadow depth with instant CSS copy." }],
    useCases: ["Designing clean content cards for web apps"],
    limitations: ["Uses standard box-shadow and border properties."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Can I customize the shadow?", answer: "Yes, adjust shadow intensity directly." }],
  },
  "css-cursor-gallery": {
    howToUse: ["Hover over any tile to test the browser cursor.", "Click a tile to copy its CSS cursor rule."],
    features: [{ title: "Interactive Cursor Grid", description: "Test all standard CSS cursor keywords on hover and copy in one click." }],
    useCases: ["Choosing the right cursor feedback for interactive UI elements"],
    limitations: ["Rendered cursor appearance depends on your OS theme."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Are all cursor values standard CSS?", answer: "Yes, every value is part of the CSS Basic User Interface specification." }],
  },
  "css-border-generator": {
    howToUse: ["Select border width, style, color, and corner radius.", "Copy the generated CSS."],
    features: [{ title: "Border & Radius Controls", description: "Supports solid, dashed, dotted, and double borders with live preview." }],
    useCases: ["Styling containers, badges, and callout boxes"],
    limitations: ["Generates uniform border rules."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Can I preview dashed and dotted borders?", answer: "Yes, switch border style from the dropdown." }],
  },
  "css-filter-generator": {
    howToUse: ["Move sliders for blur, brightness, contrast, grayscale, saturate, and hue-rotate.", "Copy the combined CSS filter rule."],
    features: [{ title: "Real-Time Filter Sliders", description: "Preview blur, brightness, contrast, grayscale, and hue rotation live." }],
    useCases: ["Tuning CSS photo effects without editing image files"],
    limitations: ["Applies standard CSS filter functions."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Do these filters work on images and divs?", answer: "Yes, the CSS filter property works on any HTML element." }],
  },
  "css-flexbox-generator": {
    howToUse: ["Choose flex-direction, justify-content, align-items, wrap, and gap.", "Copy the Flexbox container CSS."],
    features: [{ title: "Visual Flexbox Playground", description: "Live multi-item container preview with clean Flexbox CSS output." }],
    useCases: ["Aligning navigation bars, toolbars, and card rows"],
    limitations: ["Focuses on container-level Flexbox properties."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Is gap supported across browsers?", answer: "Yes, flex gap is supported in all modern browsers." }],
  },
  "css-gradient-generator": {
    howToUse: ["Pick linear or radial mode, angle, and color stops.", "Copy the CSS background property."],
    features: [{ title: "Linear & Radial Gradients", description: "Live angle and color stop controls with instant CSS copy." }],
    useCases: ["Creating subtle backgrounds and banners"],
    limitations: ["Supports two primary color stops."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Can I switch between linear and radial?", answer: "Yes, toggle the gradient type in the controls." }],
  },
  "css-gradient-text-generator": {
    howToUse: ["Enter sample heading text, pick colors and angle.", "Copy the background-clip: text CSS."],
    features: [{ title: "Cross-Browser Text Clip", description: "Includes -webkit-background-clip and text-fill-color with live preview." }],
    useCases: ["Styling display headings with subtle color gradients"],
    limitations: ["Requires modern browser support for background-clip: text."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Why is -webkit-background-clip included?", answer: "It ensures consistent rendering across Chromium and Safari." }],
  },
  "css-table-styler": {
    howToUse: ["Pick header, stripe, and border colors, padding, and toggles.", "Copy the table CSS rules."],
    features: [{ title: "Zebra Stripes & Hover", description: "Customize table headers, alternating rows, padding, and border radius." }],
    useCases: ["Making data tables readable without a UI framework"],
    limitations: ["Targets standard HTML table elements."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Does border-radius work on tables?", answer: "Yes, with overflow: hidden and border-collapse configured." }],
  },
  "css-pattern-generator": {
    howToUse: ["Choose dots, grid, stripes, or checkerboard.", "Adjust colors, spacing, and opacity, then copy the CSS."],
    features: [{ title: "Pure CSS Patterns", description: "Zero-image repeating backgrounds with live tileable preview." }],
    useCases: ["Adding subtle texture to hero sections and canvases"],
    limitations: ["Very small spacing values may alias on low-DPI screens."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Do these patterns require SVG or PNG files?", answer: "No, they are 100% pure CSS gradients." }],
  },
  "css-loading-spinner-generator": {
    howToUse: ["Pick ring, dual-ring, or pulse style and adjust size, stroke, and speed.", "Copy the CSS and @keyframes."],
    features: [{ title: "Pure CSS Keyframes", description: "Live animated spinner variants with zero JavaScript." }],
    useCases: ["Lightweight loading indicators for buttons and pages"],
    limitations: ["Respect prefers-reduced-motion in production stylesheets."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Are keyframes included in the copied CSS?", answer: "Yes, both the class and @keyframes block are included." }],
  },
  "css-grid-generator": {
    howToUse: ["Set columns, rows, column gap, row gap, and alignment.", "Copy the CSS Grid container rules."],
    features: [{ title: "Visual Grid Tracks", description: "Live grid cell preview with clean minmax(0, 1fr) track output." }],
    useCases: ["Building responsive dashboards and card grids"],
    limitations: ["Generates uniform grid tracks."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Why use minmax(0, 1fr)?", answer: "It prevents wide child content from overflowing grid tracks." }],
  },
  "css-text-shadow-generator": {
    howToUse: ["Adjust horizontal/vertical offset, blur radius, and opacity.", "Copy the text-shadow CSS."],
    features: [{ title: "RGBA Shadow Control", description: "Live typography preview with X/Y offset, blur, and opacity." }],
    useCases: ["Improving legibility of headings over imagery"],
    limitations: ["Generates a single text-shadow layer."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Can I use negative offsets?", answer: "Yes, both X and Y offsets support negative values." }],
  },
  "css-tooltip-generator": {
    howToUse: ["Enter tooltip text, select placement, and customize colors.", "Copy the pure-CSS hover tooltip rules."],
    features: [{ title: "4-Way Placement", description: "Pure-CSS top, bottom, left, and right hover tooltips without JavaScript." }],
    useCases: ["Adding lightweight hover hints to icon buttons"],
    limitations: ["Hover tooltips are not triggered on touch-only screens without focus."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Does it require JavaScript?", answer: "No, it works with pure CSS :hover." }],
  },
  "css-transform-generator": {
    howToUse: ["Adjust rotate, scale, translateX, translateY, and skewX sliders.", "Copy the combined CSS transform rule."],
    features: [{ title: "2D Transform Playground", description: "Real-time rotation, scale, translate, and skew preview." }],
    useCases: ["Testing 2D CSS transforms before adding them to components"],
    limitations: ["Covers 2D transform functions."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "Does transform affect document layout?", answer: "No, CSS transforms visually move/scale the element without reflowing siblings." }],
  },
  "css-variable-generator": {
    howToUse: ["Add or edit CSS custom property names and values.", "Preview color swatches and copy the :root CSS block."],
    features: [{ title: "Design Token Preview", description: "Live color swatch previews with automatic -- prefix normalization." }],
    useCases: ["Bootstrapping design system tokens for a new project"],
    limitations: ["Generates flat CSS custom properties."],
    complianceNotice: "Runs locally in your browser.",
    faqs: [{ question: "How do I reference these variables?", answer: "Use var(--your-token-name) anywhere in your CSS." }],
  },
  "unblur-image": {
    howToUse: [
      "Upload a soft or blurry JPG, PNG, or WebP image.",
      "Adjust Sharpness Strength, Edge Radius, Noise Threshold, and Local Clarity sliders.",
      "Use Compare Original to verify details, then download your sharpened PNG or JPG.",
    ],
    features: [
      { title: "Unsharp Mask & Clarity", description: "Enhances edge definition and micro-contrast while respecting a noise threshold." },
    ],
    useCases: [
      "Improving soft product photos, text screenshots, and slightly out-of-focus portraits",
    ],
    limitations: [
      "Optical sharpening recovers soft edges and micro-contrast, but cannot reconstruct details lost to extreme motion blur.",
    ],
    complianceNotice: "Images are processed 100% locally in your browser and never uploaded.",
    faqs: [
      { question: "How do I avoid grain when sharpening?", answer: "Increase the Noise Threshold slider slightly so flat areas stay smooth while edges sharpen." },
    ],
  },
  "screenshot-editor": {
    howToUse: [
      "Upload a screenshot or press Ctrl+V to paste directly from your clipboard.",
      "Choose Arrow, Box, Draw, Blur / Hide, or Text to annotate your screenshot.",
      "Optionally pick a clean background frame, then download or copy the edited PNG.",
    ],
    features: [
      { title: "Annotations & Blur Redaction", description: "Draw arrows, highlight boxes, text labels, and pixelate sensitive areas locally." },
    ],
    useCases: [
      "Preparing bug reports, tutorials, documentation, and social posts",
    ],
    limitations: [
      "Runs entirely in browser memory without cloud project saving.",
    ],
    complianceNotice: "Screenshots stay 100% locally in your browser and are never uploaded.",
    faqs: [
      { question: "Can I paste a screenshot directly?", answer: "Yes, press Ctrl+V (or Cmd+V on Mac) anywhere on the page to load a clipboard image." },
    ],
  },
  "gold-zakat-calculator": {
    howToUse: [
      "Select your currency and enter the current 24K gold and silver rate per Tola.",
      "Enter your gold weight (Tola or Grams) and purity (24K, 22K, 21K, 18K), plus silver, cash, and liabilities.",
      "View your net zakatable wealth, Nisab eligibility, and 2.5% Zakat due.",
    ],
    features: [{ title: "Tola & Gram + Karat Purity", description: "Converts 22K/21K/18K jewelry weight to pure 24K equivalent and checks Silver or Gold Nisab." }],
    useCases: ["Calculating annual Ramadan or lunar-year Zakat accurately"],
    limitations: ["Check your local market's daily Sarafa / bullion rate before final payment."],
    complianceNotice: "All financial calculations run locally in your browser.",
    faqs: [{ question: "Which Nisab standard should I choose?", answer: "Most scholars recommend the Silver Nisab (52.5 Tola / 612.36g) as it benefits more recipients." }],
  },
  "marla-kanal-converter": {
    howToUse: [
      "Enter an area number and choose the input unit (Marla, Kanal, Sq Ft, Gaz, Sq Meter, or Acre).",
      "Select the Marla standard used in your city/society (225, 250, or 272.25 sq ft).",
    ],
    features: [{ title: "225 & 272.25 Sq Ft Standards", description: "Supports both DHA/Lahore (225 sq ft) and traditional revenue (272.25 sq ft) Marla definitions." }],
    useCases: ["Comparing residential plot sizes across housing societies"],
    limitations: ["Verify your specific housing authority's plot measurement standard on your allotment letter."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "How many Marlas are in 1 Kanal?", answer: "1 Kanal always equals 20 Marlas." }],
  },
  "passport-photo-maker": {
    howToUse: [
      "Upload, drag & drop, or paste a clear front-facing portrait photo.",
      "Select your country size preset (35×45mm, 2×2 inch, or 40×60mm), background, and zoom.",
      "Download a single photo or a 4×6 printable sheet.",
    ],
    features: [{ title: "300 DPI Single & 4×6 Print Sheet", description: "Generates print-ready 300 DPI JPGs and multi-copy 4×6 sheets locally." }],
    useCases: ["Preparing CNIC, passport, and visa application photos at home"],
    limitations: ["Use a well-lit photo with an even background for best results."],
    complianceNotice: "Photos are processed 100% locally in your browser.",
    faqs: [{ question: "What size is Pakistani passport/CNIC photo?", answer: "35×45 mm, which is pre-selected as the default preset." }],
  },
  "bijli-bill-calculator": {
    howToUse: [
      "Select your DISCO (LESCO, IESCO, MEPCO, K-Electric, etc.) and enter total consumed units.",
      "Optionally enter Peak ToU units and FPA/QTA rate to view slab-by-slab charges and taxes.",
    ],
    features: [{ title: "Protected vs. Unprotected Slabs", description: "Shows slab rates, FC surcharge, FPA, Electricity Duty, PTV fee, and 18% GST." }],
    useCases: ["Estimating monthly electricity bills before the meter reader bill arrives"],
    limitations: ["Tariff slabs and FPA/QTA surcharges are updated periodically by NEPRA; use as an estimate."],
    complianceNotice: "Calculated locally in your browser.",
    faqs: [{ question: "Why does crossing 200 units increase the bill so much?", answer: "Crossing 200 units removes the Protected domestic subsidy and applies higher Unprotected rates." }],
  },
  "new-year-countdown-card-maker": {
    howToUse: [
      "Watch the live countdown to January 1, 2027.",
      "Choose a card theme, enter recipient name, message, and signature, then download or copy the PNG card.",
    ],
    features: [{ title: "Live Timer + Custom Card", description: "High-resolution 1080×720 New Year 2027 greeting card generator." }],
    useCases: ["Sending personalized WhatsApp and social media New Year 2027 wishes"],
    limitations: ["Countdown uses your device's local clock."],
    complianceNotice: "Runs 100% locally in your browser.",
    faqs: [{ question: "Can I write Urdu or Roman Urdu wishes?", answer: "Yes, the card canvas renders English, Roman Urdu, and Unicode text." }],
  },
  "2027-calendar-holidays": {
    howToUse: [
      "Select your country (Pakistan, US, UK, UAE, or India) and full-year or single-month view.",
      "Click Print / Save PDF to print or save a clean copy.",
    ],
    features: [{ title: "Country Holidays & Print Layout", description: "Highlights public holidays across all 12 months of 2027." }],
    useCases: ["Planning 2027 work schedules, school terms, and travel"],
    limitations: ["Islamic/lunar holiday dates are astronomical estimates subject to local moon sighting."],
    complianceNotice: "Runs 100% locally in your browser.",
    faqs: [{ question: "How do I save it as a PDF?", answer: "Click Print / Save PDF and choose 'Save as PDF' as your printer destination." }],
  },
  "ramadan-2027-countdown-timings": {
    howToUse: [
      "View the live countdown to Ramadan 2027 (1448 AH).",
      "Choose your city to see the 30-day Sehri & Iftar timetable and estimate 2.5% Zakat.",
    ],
    features: [{ title: "Astronomical Sehri/Iftar Table", description: "Computes 30-day Fajr (Sehri) and Maghrib (Iftar) times for major global cities." }],
    useCases: ["Checking Ramadan 2027 start countdown and daily fasting schedules"],
    limitations: ["Dates and times are astronomical estimates; confirm with your local moon-sighting committee and masjid."],
    complianceNotice: "Runs 100% locally in your browser.",
    faqs: [{ question: "When is Ramadan 2027 expected to begin?", answer: "Around February 8, 2027 (1448 AH), subject to official crescent sighting." }],
  },
  "email-list-verifier": {
    howToUse: [
      "Upload a CSV file (via browse, drag-and-drop, or Ctrl+V) or paste your email list directly.",
      "Click Verify Email List to run syntax checks, typo detection, disposable domain filtering, and live DNS MX record lookups.",
      "Review the Active, Risky, and Bounced/Invalid tabs, then download separated Active CSV and Inactive/Bounced CSV files.",
    ],
    features: [
      {
        title: "CSV & Paste Input",
        description:
          "Auto-extracts email columns from uploaded CSV files (drag-and-drop or Ctrl+V) or pasted text.",
      },
      {
        title: "Live DNS MX Lookup",
        description:
          "Queries real DNS MX mail server records per domain to detect invalid or unconfigured mail domains.",
      },
      {
        title: "Disposable, Role & Typo Detection",
        description:
          "Flags throwaway domains, role-based inboxes (info@, admin@), and common domain typos like gmial.com.",
      },
      {
        title: "Split CSV Export",
        description:
          "Download Active Emails CSV, Inactive/Bounced CSV, or the full report with status and reason columns.",
      },
    ],
    useCases: [
      "Cleaning newsletter and CRM CSV exports before sending campaigns",
      "Catching invalid domains and common typos like gmial.com or yaho.com",
      "Separating valid corporate/personal domains from disposable throwaway emails",
    ],
    limitations: [
      "Verifies email syntax, domain existence, disposable status, and live DNS MX mail servers. It does not perform unauthenticated SMTP inbox probing, as major mail providers and cloud networks block port 25 probing.",
    ],
    complianceNotice:
      "Email addresses are checked in memory for DNS MX records and never stored or logged on our servers.",
    faqs: [
      {
        question: "How does OmniTools check if an email will bounce?",
        answer:
          "It validates RFC syntax, flags common domain typos and disposable providers, and queries live DNS MX records to confirm the domain has active mail servers configured to receive email.",
      },
      {
        question: "Can I download active and bounced emails in separate CSV files?",
        answer:
          "Yes. After verification completes, you can download Active Emails CSV, Inactive/Bounced CSV, or the full verification report with status and reason columns.",
      },
    ],
  },
  "song-identifier": {
    howToUse: [
      "Upload or drop an audio clip (MP3, WAV, M4A, OGG, WebM) or click Record Music from Mic for up to 15 seconds.",
      "Optionally add a hint (language, era, or a few remembered words) and click Identify Song.",
      "View the matched song title, artist, heard lyrics, and click YouTube, Spotify, Genius, or Google to listen.",
    ],
    features: [
      {
        title: "Audio Upload & Mic Recording",
        description:
          "Supports Browse, Drag & Drop, Ctrl+V paste, and live 15-second microphone recording.",
      },
      {
        title: "Vocals & Lyrics Recognition",
        description:
          "Transcribes sung vocals in dozens of languages and matches them to the most likely song and artist.",
      },
      {
        title: "Instant Listen & Lyrics Links",
        description:
          "Generates one-click search links for YouTube, Spotify, Genius Lyrics, and Google.",
      },
    ],
    useCases: [
      "Finding the name of a song saved as an unnamed MP3 or WhatsApp voice note",
      "Identifying background music playing nearby using your laptop or phone mic",
      "Getting direct YouTube and Spotify links from a short audio snippet",
    ],
    limitations: [
      "Lyrics-based recognition requires audible vocals or singing unless an acoustic fingerprint token (AUDD_API_TOKEN) is configured; purely instrumental clips without vocals may not match.",
    ],
    complianceNotice:
      "Uploaded and recorded audio clips are processed temporarily in memory to identify the song and are never stored.",
    faqs: [
      {
        question: "What audio formats are supported?",
        answer:
          "MP3, WAV, M4A, OGG, WebM, AAC, and FLAC files up to 12 MB, as well as live microphone recordings.",
      },
      {
        question: "Does it work on Urdu, Hindi, English, and other languages?",
        answer:
          "Yes. Whisper speech/vocal transcription supports dozens of languages including English, Urdu, Hindi, Arabic, Spanish, and more.",
      },
    ],
  },
  "youtube-channel-analyzer": {
    howToUse: [
      "Enter any YouTube @username, handle (e.g. @mrbeast), or full channel URL.",
      "Click Analyze Channel to fetch live subscriber counts, total views, video count, and recent uploads.",
      "Select an RPM niche preset to view estimated monthly, yearly, and per-video AdSense earnings ranges.",
    ],
    features: [
      {
        title: "Live Public Channel Metrics",
        description:
          "Fetches real subscriber counts, lifetime views, video count, and the latest 15 uploads directly from YouTube.",
      },
      {
        title: "Monthly, Yearly & Per-Video Averages",
        description:
          "Calculates overall average views per video, recent 15-video average, and historical + cadence-based monthly/yearly views.",
      },
      {
        title: "Niche RPM Earnings Estimator",
        description:
          "Adjust RPM presets for Pakistan/India, Global Entertainment, Tech, or Finance niches.",
      },
    ],
    useCases: [
      "Researching competitor YouTube channels, upload cadence, and view performance",
      "Estimating realistic AdSense revenue ranges before launching a YouTube niche",
      "Checking recent per-video view performance for creators and sponsors",
    ],
    limitations: [
      "Channel subscribers, total views, and recent video views come from public YouTube data; exact AdSense revenue is private to each creator and depends on viewer country, watch time, and ad formats.",
    ],
    complianceNotice:
      "Queries public YouTube channel pages and official RSS feeds without storing user searches.",
    faqs: [
      {
        question: "Are the view counts and subscriber numbers real?",
        answer:
          "Yes. Subscriber counts, lifetime views, video count, and the latest 15 video view counts are fetched live from YouTube.",
      },
      {
        question: "Why is earnings shown as a range?",
        answer:
          "YouTube RPM (revenue per 1,000 views) varies widely by audience country, niche, and video length. Choosing the matching niche preset gives a realistic estimate.",
      },
    ],
  },
  "reel-analyzer-auto-dm": {
    howToUse: [
      "Paste a TikTok, Instagram, or Facebook Reel URL in the Analyzer tab, upload an Insights screenshot for OCR extraction, or connect your Creator OAuth account.",
      "Click Save Snapshot & Generate Improvement Report to view Engagement, Share, Save, and Comment rates with formulas and specific fixes.",
      "In the Auto DM tab, connect your Instagram Business/Creator account, pick a post, and set keyword triggers for official Private Replies.",
    ],
    features: [
      {
        title: "Honest Public, OCR & OAuth Modes",
        description:
          "Never invents metrics: shows official oEmbed metadata in public mode, local OCR confirmation, or full official API Insights when connected.",
      },
      {
        title: "Formula-Backed Improvement Report",
        description:
          "Calculates Engagement, Share, Save, and Comment rates, compares against recent videos, and diagnoses weak areas only when data exists.",
      },
      {
        title: "Official Instagram Auto DM",
        description:
          "Uses Meta webhooks and the official Private Replies API (1 DM per comment within 7 days) with AES-256-GCM encrypted tokens.",
      },
    ],
    useCases: [
      "Auditing Instagram Reels, TikToks, and Facebook Reels without scraping or sharing passwords",
      "Comparing a new Reel's engagement and save rates against your recent uploads",
      "Sending automated guide or product links via Instagram Private Replies when viewers comment a keyword",
    ],
    limitations: [
      "TikTok Auto DM is not offered because TikTok's official public API does not permit automated DM replies to comments. OAuth and Auto DM require PostgreSQL and Meta/TikTok app credentials configured on the server.",
    ],
    complianceNotice:
      "Uses only official Meta Graph API, TikTok Login Kit/Display API, and oEmbed endpoints with encrypted token storage and instant Disconnect/Data Deletion.",
    faqs: [
      {
        question: "Why do public links show 'Not available' for views or saves?",
        answer:
          "Official public oEmbed endpoints do not expose private creator analytics like reach, saves, or watch time. You can connect Creator OAuth, upload an Insights screenshot, or enter numbers manually.",
      },
      {
        question: "How does Instagram Auto DM comply with Meta rules?",
        answer:
          "It uses Meta's official Private Replies API via verified webhooks, deduplicates every comment ID, enforces the 7-day reply window, and sends at most 1 DM per comment.",
      },
    ],
  },
  promptcraft: {
    howToUse: [
      "Type a short request in English, Urdu, Roman Urdu, or Hindi (for example: 'mujhe doctor bana do' or 'passport size photo').",
      "Adjust optional settings like Aspect Ratio, Style, Lighting, Colors, or exact Text on Image, and keep 'Attaching my own photo' checked if you will upload your face.",
      "Click Generate Prompt, then copy the detailed English prompt into any AI image or video generator.",
    ],
    features: [
      {
        title: "Multilingual Intent Detection",
        description:
          "Understands English, Urdu, Roman Urdu, and Hindi requests and maps them into Photo, Outfit & Role, Social, Design, Scenes, Video, or Custom.",
      },
      {
        title: "Face & Age Preservation",
        description:
          "Automatically adds identity-lock instructions so AI tools preserve your exact face, features, skin tone, and age.",
      },
      {
        title: "Templates, Variations & Local History",
        description:
          "Includes a searchable template gallery, 'Make Another Version' variations, and browser-local prompt history.",
      },
    ],
    useCases: [
      "Creating passport-size or studio LinkedIn portrait prompts while keeping your real face",
      "Generating YouTube thumbnails, Instagram stories, logos, flyers, and product ad prompts",
      "Writing 8–10s AI video prompts with shot lists, camera movement, and audio cues",
    ],
    limitations: [
      "Safety filters strictly block sexual/NSFW prompts involving real people or minors, as well as fake IDs, forged passports, or counterfeit documents.",
    ],
    complianceNotice:
      "Prompts are generated for creative and productivity workflows; safety checks run server-side and local history stays in your browser.",
    faqs: [
      {
        question: "Can I type in Roman Urdu or Urdu script?",
        answer:
          "Yes. You can write in English, Roman Urdu (e.g. 'mujhe pilot bana do'), Urdu script, or Hindi, and PromptCraft will output a clean English prompt.",
      },
      {
        question: "Does it still work if the AI API is busy?",
        answer:
          "Yes. PromptCraft includes built-in structured templates as an automatic fallback whenever the AI API is unavailable.",
      },
    ],
  },
  "english-speaking-score": {
    howToUse: [
      "Choose a practice category (or keep All for a random mix) and read the generated English paragraph.",
      "Optional: click Listen to hear the native US or UK pronunciation before you speak.",
      "Click Start Speaking, read the paragraph clearly into your microphone, and click Stop & Get Score.",
      "Review your 0–100 Speaking Score, CEFR level, word-by-word highlights, and Words to Practice.",
      "Click New Paragraph anytime to practice with a fresh random passage and track your average score.",
    ],
    features: [
      {
        title: "Random Paragraph Every Round",
        description:
          "24 phonetically rich paragraphs across Everyday, Business & Tech, Accent & Sounds, and IELTS/Academic categories.",
      },
      {
        title: "Calibrated Pronunciation & Accent Scoring",
        description:
          "Combines unbiased Whisper speech-to-text, acoustic log-probability confidence, and phonetic word alignment to score pronunciation, accent clarity, and fluency.",
      },
      {
        title: "Interactive Word-by-Word Feedback",
        description:
          "Every word is color-coded as clear, accent-shifted, or needs practice—click any word to hear its native pronunciation.",
      },
      {
        title: "Personal Practice Dashboard",
        description:
          "Tracks your completed sessions, average score, best score, and total words practiced locally in your browser.",
      },
    ],
    useCases: [
      "Daily English speaking and accent clarity practice",
      "IELTS, TOEFL, and PTE reading-aloud preparation",
      "Polishing difficult sounds like TH, V vs W, R vs L, and silent letters",
      "Improving speaking pace (WPM) for interviews and presentations",
    ],
    limitations: [
      "Requires microphone permission in a quiet environment for best acoustic accuracy.",
      "Audio clips are limited to 12 MB per recording.",
    ],
    complianceNotice:
      "Voice recordings are sent only for immediate transcription and scoring and are not stored permanently; your practice stats remain in local browser storage.",
    faqs: [
      {
        question: "How is my English speaking score calculated?",
        answer:
          "Your score combines word-level phonetic alignment (45%), acoustic accent clarity from Whisper speech confidence (30%), and speaking fluency and pacing in words per minute (25%).",
      },
      {
        question: "Can I practice both US and UK accents?",
        answer:
          "Yes. Use the accent selector above the paragraph to listen in US English (en-US) or UK English (en-GB) before or after your recording.",
      },
    ],
  },
  "click-counter": {
    howToUse: [
      "Click the large counter number, the +Count button, or press Spacebar to increment.",
      "Customize your counter label, step size (+1, +2, +5, +10, +100), or optional target goal.",
      "Click the Fullscreen icon in the top-right corner for a distraction-free full-screen tally board.",
    ],
    features: [
      { title: "Keyboard & Tap Support", description: "Press Spacebar or Up Arrow to increment, Down Arrow to subtract, and R to reset." },
      { title: "Fullscreen Mode", description: "Expand the counter to fill your screen for events, workouts, or classroom tallies." },
    ],
    useCases: ["Workout reps and laps", "Event attendance tracking", "Inventory and scorekeeping"],
    limitations: ["Progress is saved locally in your browser via localStorage."],
    complianceNotice: "Runs 100% locally in your browser without sending counter data to any server.",
    faqs: [{ question: "Does it save my count if I refresh?", answer: "Yes, your count, label, step size, and goal are saved automatically in localStorage." }],
  },
  "dice-roller": {
    howToUse: [
      "Select a die type (D4, D6, D8, D10, D12, D20, or D100) and how many dice to roll (1–6).",
      "Click the big number, click Roll Dice, or press Spacebar to roll.",
      "Click Fullscreen to open a giant tap-anywhere dice board.",
    ],
    features: [
      { title: "Fullscreen Tap-to-Roll", description: "Tap anywhere in fullscreen mode to roll and view the giant result immediately." },
      { title: "Multi-Die & Polyhedral Support", description: "Supports classic 6-sided pipped dice as well as RPG polyhedral dice up to D100." },
    ],
    useCases: ["Board games and tabletop RPGs", "Classroom probability demos", "Quick random decisions"],
    limitations: ["Uses standard browser pseudo-random number generation (Math.random)."],
    complianceNotice: "Runs entirely client-side in your browser.",
    faqs: [{ question: "Can I roll multiple dice at once?", answer: "Yes, choose between 1 and 6 dice from the selector and see both the total and individual faces." }],
  },
  "random-country-generator": {
    howToUse: [
      "Optionally filter by continent (Asia, Europe, Americas, Africa, Oceania) or leave on All.",
      "Click Generate Random Country to reveal a new country with its flag, emblem, and facts.",
    ],
    features: [
      { title: "Flags & National Emblems", description: "Displays the country flag, ISO codes, and national emblem description." },
      { title: "Key Country Facts", description: "Includes capital, population, currency, official languages, and dialing code." },
    ],
    useCases: ["Geography quizzes and trivia", "Travel inspiration", "Classroom learning"],
    limitations: ["Population figures are rounded estimates for quick reference."],
    complianceNotice: "All country data runs locally in your browser.",
    faqs: [{ question: "Can I filter by continent?", answer: "Yes, select any continent pill above the card to draw countries only from that region." }],
  },
  "random-car-generator": {
    howToUse: [
      "Pick a vehicle category (Supercar, Sports, Sedan, SUV, Electric, JDM / Classic) or All.",
      "Click Generate Random Car to inspect make, model, horsepower, 0–60 mph, and powertrain specs.",
    ],
    features: [
      { title: "6 Vehicle Categories", description: "Curated lineup spanning modern hypercars, EVs, daily sedans, SUVs, and 90s JDM icons." },
      { title: "Performance Specs", description: "View horsepower, 0–60 mph acceleration, top speed, engine, and drivetrain." },
    ],
    useCases: ["Automotive trivia and guessing games", "Car spotting challenges", "Comparing performance specs"],
    limitations: ["Specs reflect representative factory figures for each trim."],
    complianceNotice: "Runs 100% locally in your browser.",
    faqs: [{ question: "Can I revisit cars I rolled earlier?", answer: "Yes, previously generated cars appear below the main card so you can click back anytime." }],
  },
  "live-youtube-subscriber-counter": {
    howToUse: [
      "Enter any YouTube @handle or channel URL (for example @MrBeast) and click Track Live.",
      "Choose an auto-refresh interval (15s, 30s, 60s, or manual) and optionally switch to Fullscreen mode.",
    ],
    features: [
      { title: "Real-Time Channel Stats", description: "Shows public subscriber count, total views, video count, and session growth delta." },
      { title: "Fullscreen Studio Display", description: "Clean dark studio view ideal for livestreams and milestone celebrations." },
    ],
    useCases: ["Tracking creator milestones", "Comparing channel growth", "Stream overlay displays"],
    limitations: ["YouTube abbreviates public subscriber counts for channels over 1,000 subscribers."],
    complianceNotice: "Fetches only publicly available YouTube channel page metadata.",
    faqs: [{ question: "How often does the count refresh?", answer: "You can set auto-refresh to every 15s, 30s, 60s, or refresh manually anytime." }],
  },
  "live-instagram-follower-counter": {
    howToUse: [
      "Enter a public Instagram @username or profile URL and click Track Live.",
      "Monitor follower count, following, and posts with optional auto-refresh and fullscreen mode.",
    ],
    features: [
      { title: "Public Profile Metrics", description: "Displays follower count, following count, and total posts when publicly accessible." },
      { title: "Fullscreen Display", description: "Expand the counter card for clean milestone tracking." },
    ],
    useCases: ["Tracking public creator growth", "Social media audits", "Campaign monitoring"],
    limitations: ["Private accounts and rate-limited Instagram requests cannot be fetched without login."],
    complianceNotice: "Reads only public profile metadata without requiring your Instagram password.",
    faqs: [{ question: "Why might an Instagram profile show unavailable?", answer: "Instagram occasionally rate-limits automated public lookups or blocks private profiles." }],
  },
  "live-tiktok-follower-counter": {
    howToUse: [
      "Enter any public TikTok @username or profile URL and click Track Live.",
      "View live followers, total likes, following, and videos with auto-refresh and fullscreen mode.",
    ],
    features: [
      { title: "Creator Stats Overview", description: "Shows public follower count alongside total heart/like count and video count." },
      { title: "Fullscreen Studio Mode", description: "Monitor live growth on a distraction-free dark screen." },
    ],
    useCases: ["Tracking TikTok milestones", "Livestream follower goals", "Creator benchmarking"],
    limitations: ["Only works for public TikTok profiles."],
    complianceNotice: "Fetches only publicly visible TikTok profile metadata.",
    faqs: [{ question: "Does it show total likes too?", answer: "Yes, when exposed by the public profile, total likes, following, and video counts appear below the main counter." }],
  },
};

export function getToolContent(contentKey: string): ToolContentData {
  return (
    videoToolContent[contentKey] ??
    additionalToolContent[contentKey] ?? {
      howToUse: [],
      features: [],
      useCases: [],
      limitations: [],
      complianceNotice: "",
      faqs: [],
    }
  );
}
