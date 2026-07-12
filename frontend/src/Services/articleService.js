// src/Services/articleService.js

import api from './api'
const normalizeSlug = slug => encodeURIComponent(String(slug).trim())

const articleService = {
  getCategories(config = {}) {
    return api.get('/articles/categories/', config)
  },

  getTags(config = {}) {
    return api.get('/articles/tags/', config)
  },

  getArticles(params = {}, config = {}) {
    return api.get('/articles/', {
      ...config,
      params,
    })
  },

  getFeaturedArticles(config = {}) {
    return api.get('/articles/featured/', config)
  },

  getArticleDetail(slug, config = {}) {
    return api.get(
      `/articles/${normalizeSlug(slug)}/`,
      config
    )
  },

  getBookmarks(params = {}, config = {}) {
    return api.get('/articles/bookmarks/list/', {
      ...config,
      params,
    })
  },

  toggleBookmark(articleId, config = {}) {
    return api.post(
      `/articles/bookmarks/${articleId}/toggle/`,
      {},
      config
    )
  },
}

export default articleService
