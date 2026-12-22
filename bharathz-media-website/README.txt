ADD YOUR FILES (same folder as index.html, names exactly like this, all lowercase)
  photo1.jpg to photo6.jpg   featured photos (replace the illustrated stand-ins)
  before.jpg, after.jpg      same shot, same crop: original and edited
  reel1.mp4 to reel3.mp4     short vertical videos, keep them small
  logo.webp                  already included

EDIT THE TEXT
  Headings and subtitles: search index.html for "const photos".
  Email: replace youremail@example.com.

PUT IT ONLINE (needed for the AI review)
  1. Make a free GitHub account, create a repository, upload this whole folder
     (keep review.js inside the api folder).
  2. At vercel.com, sign in with GitHub and import that repository.
  3. Get a free Gemini API key at aistudio.google.com (Get API key).
  4. In Vercel: your project > Storage > Create > Blob, set access to PUBLIC,
     and connect it to the project.
  5. In Vercel: Settings > Environment Variables, add
       GEMINI_API_KEY  = your key
       ADMIN_PASSWORD  = a long password only you know
  6. Redeploy.

Never paste your key into index.html or upload it to GitHub.
The free Gemini tier has usage limits, and Google may use what is sent to it.
Opening index.html on your computer shows the design, but upload and AI review
only work on the online site.
