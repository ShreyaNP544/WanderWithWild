/** Post codes from instagram.com/p/<code>/, newest choice first. Edit this list to change the row. */
const POSTS = ['Dg-EeXwHzvY', 'DhAmqa1H_F0', 'DgC2WhEiMQU', 'DggsCONCFWx', 'DgtozHYAIvh'];

/** Instagram's official embed, one frame per post. Frames load only when scrolled near. */
export function InstagramPosts() {
  return (
    <ul className="ovs-posts" tabIndex={0} aria-label="Instagram posts">
      {POSTS.map((code, index) => (
        <li key={code}>
          <iframe
            src={`https://www.instagram.com/p/${code}/embed/captioned/`}
            title={`Instagram post ${index + 1} of ${POSTS.length}`}
            loading="lazy"
            allow="encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        </li>
      ))}
    </ul>
  );
}
