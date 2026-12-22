import type { ToolContentData } from "@/types/tools";

export const videoToolContent: Record<string, ToolContentData> = {
  "pinterest-video-downloader": {
    howToUse: [
      "Copy the public Pinterest pin URL from your browser address bar or the Share menu in the Pinterest app.",
      "Paste the link into the URL field above using the Paste button or keyboard shortcut.",
      "Select Inspect Video to check whether a public MP4 stream is available for that pin.",
      "If a public MP4 stream is found and you are authorized to save it, choose an available quality option to download.",
    ],
    features: [
      {
        title: "Public Pin Stream Inspection",
        description:
          "Checks public Pinterest pages for direct MP4 video streams without requiring an account or browser extension.",
      },
      {
        title: "Clean Browser Download",
        description:
          "Streams verified MP4 files directly to your device with standard filenames and no added overlays.",
      },
      {
        title: "No Registration Required",
        description:
          "Use the tool immediately without creating an account, installing software, or providing personal details.",
      },
      {
        title: "Transparent Restrictions",
        description:
          "When a pin is an image, private, or uses a protected stream, the tool reports it clearly instead of guessing.",
      },
    ],
    useCases: [
      "Creators backing up their own published Pinterest Idea Pins and video pins.",
      "Marketers archiving approved brand campaign assets for offline review.",
      "Educators saving Creative Commons or explicitly licensed reference clips.",
    ],
    limitations: [
      "Only works with publicly accessible Pinterest video pins that expose a standard MP4 stream.",
      "Private boards, login-gated pins, and static image pins cannot be downloaded as video.",
      "Always respect creator copyright and Pinterest's Terms of Service.",
    ],
    complianceNotice:
      "Use this tool only for your own content, public-domain media, or videos where you have explicit permission from the rights holder.",
    faqs: [
      {
        question: "Can I download my own Pinterest video pins?",
        answer:
          "Yes. If your video pin is public and serves a standard MP4 stream, this tool can detect and save it. You can also manage original uploads in Pinterest Creator Hub.",
      },
      {
        question: "Why does a Pinterest link sometimes show no MP4 stream?",
        answer:
          "Some pins are static images, GIFs, private board items, or delivered in adaptive streaming formats that do not expose a direct public MP4 file.",
      },
      {
        question: "Does Toolspace store the videos I inspect?",
        answer:
          "No. Toolspace does not permanently store inspected URLs or downloaded media files on its servers.",
      },
      {
        question: "Is this Pinterest video downloader free?",
        answer:
          "Yes. All core utilities on Toolspace are free to use without subscriptions, credits, or mandatory registration.",
      },
    ],
  },
  "tiktok-video-downloader": {
    howToUse: [
      "Copy a public TikTok video URL (such as tiktok.com/@user/video/... or a vm.tiktok.com share link).",
      "Paste the link into the input box above.",
      "Select Inspect Video to fetch verified public metadata via TikTok's official oEmbed API.",
      "Follow the authorized save options provided for creator-enabled downloads or your own account archive.",
    ],
    features: [
      {
        title: "Official oEmbed Verification",
        description:
          "Retrieves verified video title, creator name, and thumbnail directly from TikTok's public oEmbed endpoint.",
      },
      {
        title: "Authorized Workflow Guidance",
        description:
          "Provides clear instructions for TikTok's native Save Video feature and personal data export.",
      },
      {
        title: "Fast URL Validation",
        description:
          "Checks TikTok link syntax and domain authenticity before querying external services.",
      },
    ],
    useCases: [
      "Verifying TikTok video titles, creators, and thumbnails before embedding or referencing.",
      "Locating the official download path for your own published TikTok clips.",
      "Checking whether a shared TikTok link resolves to an active public video.",
    ],
    limitations: [
      "TikTok's platform terms do not permit unauthenticated third-party extraction of watermark-free video streams.",
      "Private, friends-only, or region-restricted TikTok videos will not return public oEmbed metadata.",
    ],
    complianceNotice:
      "Toolspace uses TikTok's official public oEmbed API and does not bypass TikTok's access controls, watermarks, or platform terms.",
    faqs: [
      {
        question: "Why doesn't Toolspace provide a direct watermark-free TikTok MP4?",
        answer:
          "TikTok does not offer an unauthenticated public API for raw video downloads, and bypassing platform protections violates TikTok's Terms of Service. Instead, we verify metadata and guide you to TikTok's authorized Save Video and Data Export options.",
      },
      {
        question: "How can I download my own TikTok videos?",
        answer:
          "You can enable 'Save to device' when posting, use Share → Save video on your own clips, or request an archive in TikTok Settings → Account → Download your data.",
      },
      {
        question: "Does this tool work with short vm.tiktok.com links?",
        answer:
          "Yes, you can paste standard tiktok.com video URLs as well as vm.tiktok.com share links.",
      },
    ],
  },
  "instagram-video-downloader": {
    howToUse: [
      "Copy the URL of an Instagram Reel or video post.",
      "Paste the URL into the field above and select Inspect Link.",
      "Review the link verification and follow the Meta-authorized export steps to download your own Reels or videos.",
    ],
    features: [
      {
        title: "Link Format Verification",
        description:
          "Validates Instagram post, Reel, and share URLs safely without requesting your Instagram password.",
      },
      {
        title: "Meta-Authorized Export Steps",
        description:
          "Directs you to Instagram's official Accounts Center archive tool for downloading your own uploaded media.",
      },
      {
        title: "Zero Credential Risk",
        description:
          "Never asks for Instagram cookies, session tokens, or account logins.",
      },
    ],
    useCases: [
      "Creators looking for the official way to export their own Instagram Reels and video posts.",
      "Social media managers checking Instagram URL structure before archiving campaigns.",
    ],
    limitations: [
      "Instagram restricts automated unauthenticated access to video streams and requires Meta Graph API authorization or account login.",
      "Toolspace cannot access private accounts, Stories, or restricted Reels.",
    ],
    complianceNotice:
      "Toolspace respects Meta's Terms of Use and never circumvents Instagram authentication or scraping protections.",
    faqs: [
      {
        question: "Can I download someone else's Instagram Reel here?",
        answer:
          "No. Instagram does not provide a public unauthenticated API for downloading third-party Reels. You should ask the creator directly or use Instagram's built-in Bookmark feature.",
      },
      {
        question: "How do I download my own Instagram Reels in original quality?",
        answer:
          "Go to Instagram → Settings → Accounts Center → Your information and permissions → Download your information, or save your Reel directly before publishing.",
      },
      {
        question: "Why should I avoid sites that ask for my Instagram login?",
        answer:
          "Sharing your Instagram credentials or session cookies with third-party tools risks account compromise and violates Meta's security policies.",
      },
    ],
  },
  "youtube-video-downloader": {
    howToUse: [
      "Copy a YouTube watch, Shorts, or youtu.be link.",
      "Paste the link into the input field above and select Inspect Video.",
      "View verified video title, channel name, and thumbnail from YouTube's official oEmbed API.",
      "Use the linked YouTube Studio, Google Takeout, or official offline saving options as appropriate.",
    ],
    features: [
      {
        title: "Official YouTube oEmbed Lookup",
        description:
          "Fetches accurate video title, channel author, and thumbnail directly from youtube.com/oembed.",
      },
      {
        title: "Creator Download Shortcuts",
        description:
          "Links directly to YouTube Studio and Google Takeout so creators can export their own MP4 uploads.",
      },
      {
        title: "Supports Standard & Shorts URLs",
        description:
          "Accepts youtube.com/watch, youtube.com/shorts, and youtu.be links.",
      },
    ],
    useCases: [
      "Verifying video metadata and channel attribution before citing or embedding a YouTube video.",
      "Creators exporting MP4 backups of their own uploaded videos via YouTube Studio.",
      "Archiving an entire channel using Google Takeout.",
    ],
    limitations: [
      "YouTube's Terms of Service prohibit unauthorized third-party downloading of YouTube streams.",
      "Unlisted or private videos may not return metadata through the public oEmbed endpoint.",
    ],
    complianceNotice:
      "Toolspace complies with YouTube's Terms of Service and only surfaces official creator and platform-authorized saving workflows.",
    faqs: [
      {
        question: "How do I download my own YouTube video as an MP4?",
        answer:
          "Open YouTube Studio (studio.youtube.com), go to Content, hover over your video, click the Options menu (⋮), and select Download.",
      },
      {
        question: "Can I download multiple videos from my own channel at once?",
        answer:
          "Yes. Use Google Takeout (takeout.google.com) and select YouTube and YouTube Music to export original copies of your uploaded videos.",
      },
      {
        question: "Why doesn't Toolspace extract third-party YouTube streams?",
        answer:
          "Bypassing YouTube's stream protections violates YouTube's Terms of Service and copyright policies. We provide verified metadata lookup and direct paths to authorized options.",
      },
    ],
  },
};

export function getToolContent(contentKey: string): ToolContentData {
  return (
    videoToolContent[contentKey] ?? {
      howToUse: [],
      features: [],
      useCases: [],
      limitations: [],
      complianceNotice: "",
      faqs: [],
    }
  );
}
