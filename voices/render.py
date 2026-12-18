"""Optional offline build. Run from repo root with piper-tts and ffmpeg."""
import sys, subprocess, json
from piper import PiperVoice

voice = PiperVoice.load(sys.argv[1])
lines = [
    'Bánh mì nóng giòn đây!',
    'Cà phê sữa đá, ai uống không?',
    'Rau tươi mới về nè!',
    'Đi chợ về hả chị?',
    'Ừ, ghé qua đây uống miếng nước.',
    'Chiều nay thành phố có mưa rào và dông vài nơi.',
    'Sau đây là bản tin thể thao trong ngày.',
    'Cho em ly cà phê sữa đá nghen.',
    'Có đơn chưa chị?',
    'Ghé mua đi cô ơi!',
    'Bữa nay khỏe không?',
    'Coi chừng nghen!',
    'Đi làm hả con?',
    'Chạy xe cẩn thận nha!',
    'Cảm ơn em nha!',
    'Lại gặp em rồi!',
    'Cũng như mọi bữa hả em?',
    'Mưa rồi, vô đây trú đi!',
    'Chào anh!',
    'Ăn sáng chưa?',
    'Để chị làm cho.',
]
rate = voice.config.sample_rate
raw = bytearray()
atlas = {}
for line in lines:
    raw.extend(bytes(rate // 5 * 2))
    clip = b''.join(chunk.audio_int16_bytes for chunk in voice.synthesize(line))
    atlas[line] = [round(len(raw)/(2*rate), 4), round(len(clip)/(2*rate), 4)]
    raw.extend(clip)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-b:a','48k','voices/street.mp3'], input=raw, check=True)
with open('voices/lines.json','w') as out:
    json.dump(atlas,out,ensure_ascii=False,indent=2)
