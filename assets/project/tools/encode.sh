#!/bin/bash
# encode.sh <folder of f0000.png...> <sound.wav or -> <film.mp4> [fps=60] [crf=16]
set -e; fps=${4:-60}; crf=${5:-16}; a=(); m=(-an); [ "$2" != "-" ] && a=(-i "$2") && m=(-map 0:v -map 1:a -c:a aac -b:a 192k -shortest)
ffmpeg -v error -y -framerate $fps -i "$1/f%04d.png" "${a[@]}" -vf "scale=in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+lanczos,format=yuv420p,setsar=1" -c:v libx264 -profile:v high -crf $crf -preset medium -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv "${m[@]}" -movflags +faststart "$3"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration:format=size -of default=nw=1 "$3"
