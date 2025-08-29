import { supabase, type WhatsAppLink, type BlogPost } from './supabase'

// WhatsApp Links API
export const whatsappLinksApi = {
  // Get all links
  async getAll(): Promise<WhatsAppLink[]> {
    const { data, error } = await supabase
      .from('whatsapp_links')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  // Get link by ID
  async getById(id: string): Promise<WhatsAppLink | null> {
    const { data, error } = await supabase
      .from('whatsapp_links')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  // Get link by slug
  async getBySlug(slug: string): Promise<WhatsAppLink | null> {
    const { data, error } = await supabase
      .from('whatsapp_links')
      .select('*')
      .eq('custom_slug', slug)
      .single()
    
    if (error) throw error
    return data
  },

  // Create new link
  async create(linkData: Partial<WhatsAppLink>): Promise<WhatsAppLink> {
    // Generate WhatsApp link
    const phone = linkData.phone_number?.replace(/[^0-9]/g, '')
    const message = encodeURIComponent(linkData.message || '')
    const generated_link = `https://wa.me/${phone}${message ? `?text=${message}` : ''}`
    
    // Generate custom slug if provided
    const custom_slug = linkData.title 
      ? linkData.title.toLowerCase()
          .replace(/[^a-zA-Z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .substring(0, 50)
      : undefined

    const { data, error } = await supabase
      .from('whatsapp_links')
      .insert({
        ...linkData,
        generated_link,
        custom_slug,
        click_count: 0,
        is_protected: false
      })
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Update link
  async update(id: string, updates: Partial<WhatsAppLink>): Promise<WhatsAppLink> {
    const { data, error } = await supabase
      .from('whatsapp_links')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Increment click count
  async incrementClicks(id: string): Promise<void> {
    const { error } = await supabase.rpc('increment_click_count', { link_id: id })
    if (error) throw error
  },

  // Delete link
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('whatsapp_links')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  }
}

// Blog Posts API
export const blogPostsApi = {
  // Get all posts
  async getAll(): Promise<BlogPost[]> {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data || []
  },

  // Get post by slug
  async getBySlug(slug: string): Promise<BlogPost | null> {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .single()
    
    if (error) throw error
    
    // Increment view count
    if (data) {
      await supabase.rpc('increment_post_views', { post_id: data.id })
    }
    
    return data
  },

  // Create new post
  async create(postData: Partial<BlogPost>): Promise<BlogPost> {
    const { data, error } = await supabase
      .from('blog_posts')
      .insert({
        ...postData,
        views: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()
    
    if (error) throw error
    return data
  }
}

// Stats API
export const statsApi = {
  async getStats() {
    // Get total links
    const { count: totalLinks } = await supabase
      .from('whatsapp_links')
      .select('*', { count: 'exact', head: true })
    
    // Get total clicks
    const { data: clicksData } = await supabase
      .from('whatsapp_links')
      .select('click_count')
    
    const totalClicks = clicksData?.reduce((sum, link) => sum + (link.click_count || 0), 0) || 0
    
    // Get total posts
    const { count: totalPosts } = await supabase
      .from('blog_posts')
      .select('*', { count: 'exact', head: true })
    
    // Get total views
    const { data: viewsData } = await supabase
      .from('blog_posts')
      .select('views')
    
    const totalViews = viewsData?.reduce((sum, post) => sum + (post.views || 0), 0) || 0
    
    return {
      totalLinks: totalLinks || 0,
      totalClicks,
      totalPosts: totalPosts || 0,
      totalViews
    }
  }
}

// Admin API
export const adminApi = {
  // Simple password check (في الواقع يفضل استخدام Supabase Auth)
  async login(password: string): Promise<boolean> {
    const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'
    return password === adminPassword
  },

  // Generate article using AI (هذا سيحتاج Edge Function في Supabase)
  async generateArticle(topic: string, language: 'ar' | 'en' = 'ar'): Promise<any> {
    // هذا placeholder - سنحتاج Edge Function في Supabase للـ AI
    throw new Error('AI generation will be implemented with Supabase Edge Functions')
  }
}