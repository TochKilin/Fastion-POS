import { Injectable, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

export interface FacebookLiveComment {
  id: string;
  message: string;
  author: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class FacebookLiveService {
  readonly comments = signal<FacebookLiveComment[]>([]);
  readonly embedUrl = signal<SafeResourceUrl | null>(null);
  readonly error = signal('');
  readonly connected = signal(false);
  readonly loading = signal(false);
  private pollHandle?: ReturnType<typeof setInterval>;
  private requestHandle?: AbortController;

  constructor(private readonly sanitizer: DomSanitizer) {}

  async connect(liveVideoId: string): Promise<void> {
    this.stop();
    this.comments.set([]);
    this.error.set('');
    const id = liveVideoId.trim();
    if (!/^\d+$/.test(id)) {
      this.error.set('Enter the numeric ID from the Facebook Live video URL.');
      return;
    }
    const videoUrl = `https://www.facebook.com/watch/live/?v=${id}`;
    this.embedUrl.set(
      this.sanitizer.bypassSecurityTrustResourceUrl(
        `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(videoUrl)}&show_text=false&autoplay=true`,
      ),
    );
    this.connected.set(true);
    await this.refresh(id);
    this.pollHandle = setInterval(() => void this.refresh(id), 4000);
  }

  stop(): void {
    if (this.pollHandle) clearInterval(this.pollHandle);
    this.pollHandle = undefined;
    this.requestHandle?.abort();
    this.requestHandle = undefined;
    this.connected.set(false);
    this.embedUrl.set(null);
    this.loading.set(false);
  }

  private async refresh(liveVideoId: string): Promise<void> {
    this.requestHandle?.abort();
    const controller = new AbortController();
    this.requestHandle = controller;
    this.loading.set(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/facebook/comments?liveVideoId=${encodeURIComponent(liveVideoId)}`,
        { signal: controller.signal },
      );
      const result = (await response.json()) as {
        comments?: FacebookLiveComment[];
        error?: string;
      };
      if (!response.ok) throw new Error(result.error ?? 'Could not load Facebook comments.');
      this.comments.set([...(result.comments ?? [])].reverse());
      this.error.set('');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      this.error.set(error instanceof Error ? error.message : 'Could not load Facebook comments.');
    } finally {
      if (this.requestHandle === controller) this.loading.set(false);
    }
  }
}
