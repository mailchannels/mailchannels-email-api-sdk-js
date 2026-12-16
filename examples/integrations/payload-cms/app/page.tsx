export default function Home () {
  return (
    <main>
      <h1>MailChannels Email API</h1>
      <p>This service accepts server-to-server email requests. There is no browser send form.</p>
      <p>
        Send a POST request to <code>/api/test-email</code> with a bearer token.
      </p>
    </main>
  );
}
