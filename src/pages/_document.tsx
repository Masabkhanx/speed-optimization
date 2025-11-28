import Document, {
  Html,
  Head,
  Main,
  NextScript,
  DocumentContext,
} from 'next/document';

export default class CustomDocument extends Document {
  static async getInitialProps(ctx: DocumentContext) {
    return Document.getInitialProps(ctx);
  }

  render() {
    return (
      <Html lang="en">
        <Head>

          {/* --- Optional: Keep your preconnects for other domains --- */}
          <link rel="preconnect" href="https://lh3.googleusercontent.com" />
          <link rel="preconnect" href="https://i.pravatar.cc" />
          <link rel="preconnect" href="https://sim2day.com" />
          <link rel="preconnect" href="https://api.sim2day.com" />
          <link rel="preconnect" href="https://babasim.com" />
          <link rel="preconnect" href="https://api.babasim.com" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
