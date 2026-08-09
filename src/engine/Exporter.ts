import { ExportProgress, ExportSettings, Project } from '../types';
import { videoEngine } from './VideoEngine';

export class Exporter {
  public async exportProject(
    project: Project,
    settings: ExportSettings,
    onProgress: (progress: ExportProgress) => void
  ): Promise<string> {
    const { width, height } = videoEngine.getDimensions(settings.resolution, project.aspectRatio);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const fps = settings.fps;
    const totalFrames = Math.ceil(project.duration * fps);
    const frameInterval = 1 / fps;

    onProgress({
      isExporting: true,
      progress: 0,
      currentFrame: 0,
      totalFrames,
      fps,
      estimatedTimeLeft: project.duration,
      statusMessage: 'Preparing high-speed render engine...',
    });

    // Check if MediaRecorder is supported
    const stream = canvas.captureStream(fps);
    let mimeType = 'video/webm;codecs=vp9';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm';
    }

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond:
        settings.quality === 'lossless'
          ? 25000000
          : settings.quality === 'high'
          ? 12000000
          : settings.quality === 'medium'
          ? 6000000
          : 3000000,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.start();

    // Render frame by frame
    const startTime = Date.now();
    for (let frame = 0; frame < totalFrames; frame++) {
      const currentTime = frame * frameInterval;
      videoEngine.renderFrame(canvas, project, currentTime);

      const percent = Math.round(((frame + 1) / totalFrames) * 100);
      const elapsedSec = (Date.now() - startTime) / 1000;
      const fpsReal = frame > 0 ? frame / elapsedSec : fps;
      const remainingFrames = totalFrames - frame;
      const estimatedSecLeft = Math.ceil(remainingFrames / (fpsReal || 1));

      onProgress({
        isExporting: true,
        progress: percent,
        currentFrame: frame + 1,
        totalFrames,
        fps: Math.round(fpsReal),
        estimatedTimeLeft: estimatedSecLeft,
        statusMessage: `Rendering frame ${frame + 1} of ${totalFrames} (${percent}%)`,
      });

      // Allow event loop breather for smooth browser UI
      if (frame % 5 === 0) {
        await new Promise((r) => setTimeout(r, 8));
      }
    }

    recorder.stop();

    return new Promise((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        onProgress({
          isExporting: false,
          progress: 100,
          currentFrame: totalFrames,
          totalFrames,
          fps,
          estimatedTimeLeft: 0,
          statusMessage: 'Render complete! File ready for download.',
          outputUrl: url,
        });
        resolve(url);
      };
    });
  }
}

export const exporter = new Exporter();
