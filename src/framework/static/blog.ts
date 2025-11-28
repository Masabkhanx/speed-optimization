export const blogData = {
    title: 'blog-main-title',
    featuredPost: {
      id: '1',
      title: 'blog-featured-title',
      excerpt: 'blog-featured-excerpt',
      category: 'blog-category-engineering',
      date: '2023-06-15',
      readTime: 5,
      image: 'https://pickbazarlaravel.s3.ap-southeast-1.amazonaws.com/2146/Gadget-banners.png',
      author: {
        name: 'blog-author-john',
        avatar: '/images/authors/john.jpg'
      },
      slug: 'introducing-our-new-platform'
    },
    posts: [
      {
        id: '2',
        title: 'blog-post-one-title',
        excerpt: 'blog-post-one-excerpt',
        category: 'blog-category-product',
        date: '2023-05-20',
        readTime: 4,
        image: 'https://pickbazarlaravel.s3.ap-southeast-1.amazonaws.com/1716/Gaming.jpg',
        author: {
          name: 'blog-author-sarah',
          avatar: '/images/authors/sarah.jpg'
        },
        slug: 'product-update-q2-2023'
      },
      {
        id: '3',
        title: 'blog-post-two-title',
        excerpt: 'blog-post-two-excerpt',
        category: 'blog-category-company',
        date: '2023-04-10',
        readTime: 7,
        image: 'https://pickbazarlaravel.s3.ap-southeast-1.amazonaws.com/1725/Gaming-3.jpg',
        author: {
          name: 'blog-author-mike',
          avatar: '/images/authors/mike.jpg'
        },
        slug: 'our-series-a-funding'
      },
      
    ],
    categories: [
      { id: '1', name: 'blog-category-all', count: 12 },
      { id: '2', name: 'blog-category-engineering', count: 5 },
      { id: '3', name: 'blog-category-product', count: 4 },
      { id: '4', name: 'blog-category-company', count: 3 }
    ]
  };