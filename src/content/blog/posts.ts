export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  relatedToolSlugs: string[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "how-to-export-your-own-videos-from-major-platforms",
    title: "How to Export Your Own Videos Safely from Major Platforms",
    excerpt:
      "A practical reference for creators who want to back up their original uploads from YouTube, Instagram, TikTok, and Pinterest using official tools.",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-22",
    readTime: "4 min read",
    sections: [
      {
        heading: "Why official creator export workflows matter",
        paragraphs: [
          "Backing up your published videos ensures you never lose access to original footage if an account is locked or a project is archived. Using official platform tools also protects your account credentials and keeps your workflow compliant with platform terms.",
        ],
      },
      {
        heading: "YouTube Studio and Google Takeout",
        paragraphs: [
          "For individual uploads, YouTube Studio lets channel owners download an MP4 copy directly from the Content tab. For full channel backups, Google Takeout exports original video files in bulk.",
        ],
      },
      {
        heading: "Instagram & TikTok Personal Archives",
        paragraphs: [
          "Both Instagram (via Meta Accounts Center) and TikTok (via Settings → Account → Download your data) provide self-service archive exports for your own uploaded Reels and clips without sharing your password with third-party sites.",
        ],
      },
    ],
    relatedToolSlugs: [
      "youtube-video-downloader",
      "instagram-video-downloader",
      "tiktok-video-downloader",
      "pinterest-video-downloader",
    ],
  },
  {
    slug: "understanding-video-containers-mp4-vs-webm",
    title: "Understanding Web Video Formats: MP4, WebM, and Streaming",
    excerpt:
      "Learn why some platforms serve direct MP4 files while others use adaptive streaming playlists, and what that means for compatibility.",
    publishedAt: "2026-12-15",
    updatedAt: "2026-12-22",
    readTime: "3 min read",
    sections: [
      {
        heading: "Direct MP4 files vs. adaptive streaming",
        paragraphs: [
          "A standard MP4 file packages both video and audio into a single portable container. Adaptive streaming formats such as HLS (.m3u8) or DASH (.mpd) split video into small segments across multiple bitrates so players can adjust quality smoothly.",
        ],
      },
      {
        heading: "Choosing compatible formats",
        paragraphs: [
          "MP4 (H.264 + AAC) remains the most widely supported container across mobile devices, desktop editors, and browsers. WebM is common on the web for open-source VP9 and AV1 playback.",
        ],
      },
    ],
    relatedToolSlugs: [
      "pinterest-video-downloader",
      "youtube-video-downloader",
    ],
  },
  {
    slug: "how-to-optimize-images-and-pdfs-for-web-and-email",
    title: "How to Optimize Images and PDFs for Fast Web Loading and Email",
    excerpt:
      "Practical steps to compress PDFs without losing text clarity, remove photo backgrounds cleanly, and convert HEIC or WebP images.",
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-22",
    readTime: "4 min read",
    sections: [
      {
        heading: "Keep text-based PDFs crisp while shrinking file size",
        paragraphs: [
          "Text-only PDFs are often already compact; rasterizing them into JPEG pages can accidentally make small files larger. Use lossless object-stream optimization first, and reserve image downsampling for scanned or photo-heavy documents.",
        ],
      },
      {
        heading: "Browser-side AI background removal and format conversion",
        paragraphs: [
          "Modern WebAssembly and ONNX segmentation models run directly inside your browser, letting you isolate subjects, export transparent PNGs, or convert iPhone HEIC photos to universal JPG without uploading private images to third-party servers.",
        ],
      },
    ],
    relatedToolSlugs: [
      "image-background-remover",
      "compress-pdf",
      "heic-to-jpg",
      "image-compressor",
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
