export interface RedditStory {
  title: string;
  text: string;
  author: string;
  url: string;
}

export async function fetchLucidDreamingStories(limit: number = 10): Promise<RedditStory[]> {
  try {
    const response = await fetch(
      `https://www.reddit.com/r/LucidDreaming/top.json?limit=${limit}&t=month`,
      {
        headers: {
          'User-Agent': 'lucid-dreamer/1.0.0',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Reddit API returned ${response.status}`);
    }

    const data = await response.json();
    const stories: RedditStory[] = [];

    for (const child of data.data.children) {
      const post = child.data;

      // Only include text posts with substantial content
      if (post.selftext && post.selftext.length > 500) {
        stories.push({
          title: post.title,
          text: post.selftext,
          author: post.author,
          url: `https://reddit.com${post.permalink}`,
        });
      }
    }

    return stories;
  } catch (error) {
    throw new Error(`Failed to fetch Reddit stories: ${error}`);
  }
}
