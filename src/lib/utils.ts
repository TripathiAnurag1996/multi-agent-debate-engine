import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging Tailwind classes with clsx for conditional styles.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a character count for LinkedIn display (max 3000).
 */
export function formatLinkedInCharCount(count: number): string {
  return `${count.toLocaleString()} / 3,000`;
}

/**
 * Calculates estimated reading time based on word count (avg 200 wpm).
 */
export function estimateReadingTime(text: string | undefined | null): string {
  if (!text) return '0s';
  const words = text.trim().split(/\s+/).length;
  const minutes = words / 200;
  if (minutes < 0.5) return '30s';
  return `${Math.ceil(minutes)}m`;
}
/**
 * NUCLEAR SANITIZER v2: Strips JSON wrappers, technical prefixes, and markdown 
 * to ensure a clean display string, even if the AI response is malformed or truncated.
 */
export function sanitizeAgentContent(text: string | undefined | null): string {
  if (!text) return "";
  
  let cleaned = text.trim();
  
  // 1. Stage 1: Absolute Tag Extraction (handles truncated output)
  const tagStartMatch = cleaned.match(/<(post|content|draft|output|final_post)>/i);
  if (tagStartMatch) {
    const tagName = tagStartMatch[1];
    const startIndex = tagStartMatch.index! + tagStartMatch[0].length;
    const endMatch = cleaned.match(new RegExp(`</${tagName}>`, 'i'));
    
    if (endMatch) {
      // Complete tag found
      return cleaned.substring(startIndex, endMatch.index).trim();
    } else {
      // TRUNCATED CASE: No closing tag, take everything from start tag to end of string
      // This is common when the model hits token limits.
      const truncated = cleaned.substring(startIndex).trim();
      // If it ends with a stray quote/brace from the JSON wrapper, strip them
      return truncated.replace(/"\s*\}?$/, '').trim();
    }
  }

  // 2. Stage 2: Field Extraction (for standard JSON field leakage)
  // We look for the "content": " marker and extract until the end or next field
  const fieldMatch = cleaned.match(/"(?:content|analysis|text|post)":\s*"/i);
  if (fieldMatch) {
    const startIndex = fieldMatch.index! + fieldMatch[0].length;
    const remaining = cleaned.substring(startIndex);
    
    // Attempt to find the real end of the string (closing quote NOT followed by comma/brace)
    // For truncated responses, we just take the whole remaining part.
    // If it ends with "}", it's likely the end of the JSON object.
    const extracted = remaining.replace(/"\s*\}?$/, '').trim();
    
    // If it contains a <post> tag inside (but Stage 1 missed it for some reason), recurse
    if (extracted.includes('<post>')) {
      return sanitizeAgentContent(extracted);
    }
    
    return extracted;
  }
  
  // 3. Stage 3: Technical Prefix Stripping
  cleaned = cleaned.replace(/^(REFINEMENT ROUND|DRAFT|ROUND|STEP|AGENT|CREATOR|CRITIC|GUARDIAN|ENGAGEMENT)\s*\d*[:\s-]*/i, '');
  
  // 4. Stage 4: Generic JSON Clean-up (Last Resort)
  if (cleaned.startsWith('{') && cleaned.includes(':')) {
    cleaned = cleaned.replace(/^\{[\s\S]*?:\s*"/i, '').replace(/"\s*\}$/i, '');
  }

  // 5. Stage 5: Markdown & Artifact Cleaning
  cleaned = cleaned.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').replace(/`/g, '');
  
  // 6. Stage 6: Power-Unescape JSON artifacts (\n, \", etc.)
  cleaned = cleaned.replace(/\\n/g, '\n')
                   .replace(/\\"/g, '"')
                   .replace(/\\'/g, "'")
                   .replace(/\\t/g, '  ')
                   .replace(/\\r/g, '')
                   .replace(/\\u[0-9a-fA-F]{4}/g, (match) => String.fromCharCode(parseInt(match.slice(2), 16)));

  return cleaned.trim();
}
