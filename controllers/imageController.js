const https = require('https');

// Style enhancement lookup
const STYLE_PROMPTS = {
  photorealistic: 'photorealistic, 8k resolution, highly detailed, professional photography, studio lighting',
  cyberpunk: 'cyberpunk style, neon lights, futuristic city, vivid colors, sci-fi aesthetic',
  anime: 'anime style, studio ghibli inspired, vibrant colors, detailed illustration, clean lines',
  digital_art: 'digital art, concept art, trending on artstation, majestic lighting, 4k resolution',
  cinematic: 'cinematic still, dramatic lighting, 35mm photograph, movie scene, depth of field'
};

/**
 * Generate AI Image Endpoint (100% Free API - Pollinations AI)
 */
exports.generateImage = async (req, res) => {
  try {
    const { prompt, style = 'photorealistic', width = 768, height = 768 } = req.body;
    
    if (!prompt || prompt.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please provide a valid image prompt.' });
    }

    const cleanPrompt = prompt.trim();
    const styleModifier = STYLE_PROMPTS[style] || STYLE_PROMPTS.photorealistic;
    const finalPrompt = `${cleanPrompt}, ${styleModifier}`;

    // Generate Pollinations AI URL (100% Free AI Inference)
    const seed = Math.floor(Math.random() * 1000000);
    const encodedPrompt = encodeURIComponent(finalPrompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;

    return res.status(200).json({
      success: true,
      message: 'AI Image generated successfully!',
      data: {
        imageUrl,
        prompt: cleanPrompt,
        style,
        seed,
        createdAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error generating image:', error);
    return res.status(500).json({ success: false, message: 'Failed to generate AI image. Please try again.' });
  }
};
