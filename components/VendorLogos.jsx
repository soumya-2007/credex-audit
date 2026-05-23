import React from 'react';

// Cursor Logo (Sleek minimalist code editor block & cursor)
export function CursorLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#18181B" />
      <path d="M7 6H17C17.5523 6 18 6.44772 18 7V17C18 17.5523 17.5523 18 17 18H7C6.44772 18 6 17.5523 6 17V7C6 6.44772 6.44772 6 7 6Z" stroke="#A78BFA" strokeWidth="1.5" />
      <path d="M10 10L14 14M14 10L10 14" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 14.5V16.5M14 16.5H12" stroke="#F4F4F5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// GitHub Copilot Logo (Stylized modern octocat or AI pilot headset)
export function GitHubLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#18181B" />
      <path d="M12 5C8.13401 5 5 8.13401 5 12C5 15.093 6.65856 17.7989 9.12497 19.2483C9.09633 19.043 9.07089 18.7303 9.07089 18.3976V17.0601C7.0392 17.4727 6.5492 16.2917 6.5492 16.2917C6.20811 15.4851 5.71714 15.2709 5.71714 15.2709C5.05607 14.8465 5.76678 14.8549 5.76678 14.8549C6.49658 14.9032 6.88078 15.5592 6.88078 15.5592C7.53051 16.5986 8.58334 16.2982 9.00164 16.1217C9.06677 15.6821 9.25553 15.3813 9.4639 15.2127C7.84277 15.0416 6.13849 14.4565 6.13849 11.8384C6.13849 11.0926 6.42171 10.4828 6.88339 10.0051C6.80806 9.83226 6.55944 9.13529 6.95079 8.20015C6.95079 8.20015 7.5615 8.01639 8.9515 8.89315C9.5317 8.74235 10.1539 8.66695 10.7719 8.66395C11.3899 8.66695 12.0121 8.74235 12.5936 8.89315C13.9823 8.01639 14.5916 8.20015 14.5916 8.20015C14.9843 9.13529 14.7356 9.83226 14.6603 10.0051C15.1233 10.4828 15.4039 11.0926 15.4039 11.8384C15.4039 14.4636 13.697 15.0388 12.0703 15.2071C12.3323 15.4194 12.5647 15.8398 12.5647 16.4842V18.3976C12.5647 18.7337 12.5379 19.0493 12.5087 19.2513C14.9708 17.7979 16.626 15.0925 16.626 12C16.626 8.13401 13.492 5 12 5Z" fill="#F4F4F5" />
    </svg>
  );
}

// Anthropic Claude Logo (Stylized clay-orange geometric grid)
export function ClaudeLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#18181B" />
      <path d="M12 6L7 17H9.2L10.2 14.6H13.8L14.8 17H17L12 6ZM10.9 12.8L12 10.1L13.1 12.8H10.9Z" fill="#F97316" />
      <circle cx="12" cy="11.5" r="4.5" stroke="#F97316" strokeWidth="1.2" strokeDasharray="2 2" />
    </svg>
  );
}

// OpenAI Logo (Stylized spiral representing ChatGPT & API)
export function OpenAILogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#18181B" />
      <path d="M16.5 10.8C16.8 9.9 16.7 9 16.2 8.3C15.6 7.4 14.5 7.1 13.6 7.4C13.2 6.5 12.3 5.9 11.3 6C10.2 6.1 9.3 6.9 9.1 7.9C8.3 7.8 7.4 8.2 7.1 9C6.6 9.8 6.7 10.9 7.4 11.6C7.1 12.5 7.2 13.4 7.7 14.1C8.3 15 9.4 15.3 10.3 15C10.7 15.9 11.6 16.5 12.6 16.4C13.7 16.3 14.6 15.5 14.8 14.5C15.6 14.6 16.5 14.2 16.8 13.4C17.4 12.6 17.3 11.5 16.5 10.8ZM12.7 15.2C12.1 15.2 11.5 14.8 11.3 14.2L13.1 13.2L13.9 14.6C13.6 15 13.2 15.2 12.7 15.2ZM10.3 13.8L9.5 12.4L11.3 11.4V13.4C10.9 13.4 10.5 13.6 10.3 13.8ZM8.6 11C8.6 10.4 9 9.9 9.6 9.7L10.4 11.1L8.6 12.1C8.6 11.7 8.6 11.3 8.6 11ZM11.1 8.6C11.7 8.6 12.3 9 12.5 9.6L10.7 10.6V8.6C10.8 8.6 10.9 8.6 11.1 8.6ZM13.5 10L14.3 11.4L12.5 12.4V10.4C12.9 10.4 13.3 10.2 13.5 10ZM15.2 12.8C15.2 13.4 14.8 13.9 14.2 14.1L13.4 12.7L15.2 11.7C15.2 12.1 15.2 12.5 15.2 12.8Z" fill="#10B981" />
    </svg>
  );
}

// Google Gemini Logo (Beautiful glowing star)
export function GeminiLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#18181B" />
      <path d="M12 4C12 8.41828 8.41828 12 4 12C8.41828 12 12 15.5817 12 20C12 15.5817 15.5817 12 20 12C15.5817 12 12 8.41828 12 4Z" fill="url(#gemini-grad)" />
      <defs>
        <linearGradient id="gemini-grad" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#60A5FA" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// Windsurf Logo (Sleek wave/surfing sail icon)
export function WindsurfLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="24" height="24" rx="6" fill="#18181B" />
      <path d="M7 18C7 18 10 16 12 16C14 16 17 18 17 18V9C17 9 14 6 12 6C10 6 7 9 7 9V18Z" stroke="#06B6D4" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 6V16" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7 13.5H17" stroke="#06B6D4" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1.5 1.5" />
    </svg>
  );
}

// Map helper to fetch icon by string ID
export function getVendorIcon(toolId, className = 'w-5 h-5') {
  switch (toolId) {
    case 'cursor':
      return <CursorLogo className={className} />;
    case 'copilot':
      return <GitHubLogo className={className} />;
    case 'claude':
      return <ClaudeLogo className={className} />;
    case 'chatgpt':
    case 'openai':
      return <OpenAILogo className={className} />;
    case 'anthropic':
      return <ClaudeLogo className={className} />;
    case 'gemini':
      return <GeminiLogo className={className} />;
    case 'windsurf':
      return <WindsurfLogo className={className} />;
    default:
      return null;
  }
}
