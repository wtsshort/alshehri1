import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database Types
export interface WhatsAppLink {
  id: string
  title?: string
  phone_number: string
  message?: string
  generated_link: string
  custom_slug?: string
  short_url?: string
  click_count: number
  expires_at?: string
  is_protected: boolean
  password?: string
  tags?: string
  created_at: string
  updated_at: string
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  content: string
  excerpt?: string
  author?: string
  category?: string
  status: 'draft' | 'published'
  views: number
  featured_image?: string
  meta_title?: string
  meta_description?: string
  keywords?: string
  og_title?: string
  og_description?: string
  focus_keyword?: string
  language: string
  reading_time: number
  created_at: string
  updated_at: string
}