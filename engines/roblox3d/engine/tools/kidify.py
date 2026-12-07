"""Make the narrator squeaky like the popular "in this town" stories: raise the pitch, keep the speed.
    python kidify.py <in.mp3|wav> <out.mp3|wav> [--pitch 1.30]
1.30 = ~276 Hz median for the stock ElevenLabs voice Mimi (the kit's default narrator); 1.45 = ~308 Hz.
Uses ffmpeg's rubberband filter when available, otherwise resampling + atempo (same result, no install)."""
import shutil, subprocess, sys

args = [a for a in sys.argv[1:]]
pitch = 1.30
if '--pitch' in args:
    i = args.index('--pitch'); pitch = float(args[i + 1]); del args[i:i + 2]
if len(args) != 2:
    sys.exit(__doc__)
src, dst = args
ff = shutil.which('ffmpeg') or sys.exit('ffmpeg not found: run setup again')
has_rb = 'rubberband' in subprocess.run([ff, '-hide_banner', '-filters'], capture_output=True, text=True).stdout
if has_rb:
    af = f'rubberband=pitch={pitch}:formant=shifted:pitchq=quality'
else:
    sr = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', src],
                            capture_output=True, text=True).stdout.strip() or 44100)
    af = f'asetrate={int(sr * pitch)},aresample={sr},atempo={1 / pitch:.5f}'
codec = ['-c:a', 'pcm_s16le'] if dst.lower().endswith('.wav') else ['-b:a', '192k']
subprocess.run([ff, '-v', 'error', '-y', '-i', src, '-af', af, '-ar', '44100'] + codec + [dst], check=True)
print(f'{dst}: pitch x{pitch} ({"rubberband" if has_rb else "resample"})')
