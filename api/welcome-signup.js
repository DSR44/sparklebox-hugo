// Regular Sparklebox signup welcome. Not used for The Layered Tree.
export function sanctuaryWelcomeHtml(includeGuide = false) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Welcome to Sparklebox</title>
<style>
@media only screen and (max-width:620px){
  .card{width:100% !important;}
  .pad{padding-left:24px !important;padding-right:24px !important;}
  .tile{display:block !important;width:auto !important;margin-bottom:10px !important;}
  .tile-gap{display:none !important;}
  .wordmark{font-size:20px !important;letter-spacing:4px !important;}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:#07162C;">
<div class="preheader" style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">A one-minute practice for the moment you arrive, and the two small rituals that run here every day.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#07162C;">
<tr><td align="center" style="padding:28px 12px;">

  <!-- Letter card -->
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" class="card" style="width:100%;max-width:600px;background-color:#FBF7EC;border-radius:14px;overflow:hidden;">

    <!-- Header: Elle Vida celestial banner + midnight band -->
    <tr><td style="padding:0;font-size:0;line-height:0;">
      <img src="https://www.sparklebox.blog/images/elle-vida-letterhead.webp" width="600" alt="Elle Vida beneath a crescent moon" style="display:block;width:100%;max-width:600px;height:auto;">
    </td></tr>
    <tr><td align="center" style="background-color:#07162C;padding:22px 40px 24px 40px;">
      <div class="wordmark" style="font-family:Georgia,'Times New Roman',serif;font-size:24px;letter-spacing:6px;color:#F8F1DC;">SPARKLEBOX</div>
      <div style="font-family:Georgia,serif;font-style:italic;font-size:14px;color:#A8CEE0;padding-top:6px;">Welcome &middot; by Elle Vida</div>
      <div style="padding-top:16px;">
        <span style="display:inline-block;width:54px;border-top:1px solid #E9C785;font-size:0;">&nbsp;</span>
        <span style="color:#E9C785;font-size:11px;padding:0 8px;">&#10022;</span>
        <span style="display:inline-block;width:54px;border-top:1px solid #E9C785;font-size:0;">&nbsp;</span>
      </div>
    </td></tr>

    <!-- Mantra block -->
    <tr><td align="center" class="pad" style="padding:30px 48px 4px 48px;">
      <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:3px;color:#8A7B4F;">THE FIRST MINUTE</div>
      <div style="font-family:Georgia,serif;font-style:italic;font-size:20px;line-height:1.55;color:#2A2140;padding-top:10px;">You are here. One minute, before anything else.</div>
      <div style="font-family:Georgia,serif;font-size:12px;color:#8A7B4F;padding-top:8px;"></div>
    </td></tr>

    <!-- Body -->
    <tr><td class="pad" style="padding:26px 48px 0 48px;font-family:Georgia,serif;font-size:16.5px;line-height:1.75;color:#33302E;">
      <p style="margin:0 0 18px 0;">Hey,</p>
      <p style="margin:0 0 18px 0;">You probably signed up with your shoulders somewhere near your ears. Most people do. Before you read another word, try the smallest thing I teach:</p>
      <p style="margin:0 0 18px 0;"><strong>The First Minute</strong><br>1. Put both feet flat on the floor. Feel the whole sole, heel to toes.<br>2. Breathe in for 4, hold for 2, out for 6. Three rounds.<br>3. On the last out-breath, name one thing in the room you can actually see. Not think about. See.</p>
      <p style="margin:0 0 18px 0;">That drop you felt in your chest is the whole subject of this place. Your body predicted the next moment before it arrived, and for one minute you gave it different information.</p>
      <p style="margin:0 0 18px 0;">I am Elle Vida. Nobody taught me this system and I did not take it from a book. I built it by watching my own perception for years — the jaw that clenched before a phone call, the face in the mirror that stopped registering, the answers that only arrived in the shower, when I had stopped gripping the question. I named the states I kept finding, and then I built small tests to check whether the map was true. It held. That map is Sparklebox: the states we move through all day, and body-first ways to find out which one you are in. Two rituals run here:</p>
      <p style="margin:0 0 18px 0;"><strong>The MuseBox</strong> — every morning, a mantra and two dream prompts. A sentence to carry, and pictures to meet in the evening.<br><strong>The Daily Reset</strong> — a one-minute nervous system check-in on the homepage. One observation, one small reset, done.</p>
      <p style="margin:0 0 18px 0;">A letter arrives from me each Sunday with one practice in it. Nothing here will chase you.</p>
      <p style="margin:14px 0 0 0;font-style:italic;color:#2A2140;">Elle Vida</p>
    </td></tr>

    ${includeGuide ? `
    <!-- The one-page guide. ONLY for the pages whose box promises it (Manal, 2026-12-23):
         the regular welcome is unchanged for every other signup. -->
    <tr><td align="center" class="pad" style="padding:6px 48px 2px 48px;">
      <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:3px;color:#8A7B4F;padding-bottom:12px;">YOUR ONE-PAGE GUIDE</div>
      <div style="font-family:Georgia,serif;font-size:15px;color:#2A2140;line-height:1.7;padding-bottom:14px;">
        <strong>Somatic Resets by State</strong> &mdash; eleven practices on one page, sorted by how your body feels right now: anxious, overwhelmed, numb, wired, grieving. Find your state, do its reset. Each one takes under a minute to start.
      </div>
      <a href="https://www.sparklebox.blog/downloads/somatic-resets-by-state.pdf" style="display:inline-block;background-color:#E9C785;color:#2A2140;font-family:Georgia,serif;font-size:15px;letter-spacing:1px;text-decoration:none;padding:13px 30px;border-radius:999px;">Open the guide &rarr;</a>
      <div style="font-family:Georgia,serif;font-size:12.5px;color:#8A7B4F;padding-top:10px;">Yours to keep. Print it or keep it open on your phone.</div>
    </td></tr>
    ` : ''}

    <!-- One quiet door (single CTA) -->
    <tr><td align="center" class="pad" style="padding:30px 48px 6px 48px;">
      <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:3px;color:#8A7B4F;padding-bottom:12px;">IF YOU WANT IT</div>
      <a href="https://www.sparklebox.blog/musebox-dreams/" style="display:inline-block;background-color:#07162C;color:#F8F1DC;font-family:Georgia,serif;font-size:15px;letter-spacing:1px;text-decoration:none;padding:13px 30px;border-radius:999px;border:1px solid #E9C785;">Today&rsquo;s MuseBox</a>
      <div style="font-family:Georgia,serif;font-size:12.5px;color:#8A7B4F;padding-top:10px;">A mantra and two dream prompts, live this morning.</div>
    </td></tr>

    <!-- Rituals strip -->
    <tr><td class="pad" style="padding:28px 48px 0 48px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td width="48%" class="tile" style="background-color:#F1EAD6;border-radius:10px;padding:16px 18px;font-family:Georgia,serif;">
          <div style="font-size:14px;color:#2A2140;">&#9790; The MuseBox</div>
          <div style="font-size:12.5px;line-height:1.5;color:#6B6250;padding-top:4px;">A mantra and two dream prompts, every morning.</div>
        </td>
        <td width="4%" class="tile-gap"></td>
        <td width="48%" class="tile" style="background-color:#EAF0E4;border-radius:10px;padding:16px 18px;font-family:Georgia,serif;">
          <div style="font-size:14px;color:#2A2140;">&#127807; The Daily Reset</div>
          <div style="font-size:12.5px;line-height:1.5;color:#6B6250;padding-top:4px;">A sixty-second nervous system check-in, on the homepage.</div>
        </td>
      </tr>
      </table>
    </td></tr>

    <!-- Footer -->
    <tr><td align="center" style="padding:30px 40px 34px 40px;">
      <div style="font-family:Georgia,serif;font-size:12px;line-height:1.7;color:#8A7B4F;">
        Perception is creation. Light waits for an open eye.<br>
        <a href="https://sparklebox.blog" style="color:#8A7B4F;">sparklebox.blog</a> &middot;
        <a href="https://www.instagram.com/sparklebox_by_elle_vida_/" style="color:#8A7B4F;">Instagram</a> &middot;
        <a href="https://www.pinterest.com/blingsp444/" style="color:#8A7B4F;">Pinterest</a><br>
        You are receiving this because you signed up at sparklebox.blog.<br>
        <a href="mailto:Elle_Vida@sparklebox.blog?subject=Unsubscribe" style="color:#8A7B4F;">Unsubscribe</a>
      </div>
    </td></tr>

  </table>
  <!-- /Letter card -->

</td></tr>
</table>
</body>
</html>
`;
}
