import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const RECHECK_MS = [150, 600];

export default class DockDodger extends Extension {
    enable() {
        this._timeouts = new Set();
        this._pending = new Map();
        this._createdId = global.display.connect('window-created', (_d, win) => this._onCreated(win));
        this._resizedId = global.window_manager.connect('size-change', (_wm, actor) => {
            if (actor.meta_window.isTiled)
                this._recheck(() => this._returnToTile(actor.meta_window));
        });
    }

    disable() {
        global.display.disconnect(this._createdId);
        this._createdId = 0;
        global.window_manager.disconnect(this._resizedId);
        this._resizedId = 0;
        for (const [actor, id] of this._pending)
            actor.disconnect(id);
        this._pending = null;
        for (const id of this._timeouts)
            GLib.source_remove(id);
        this._timeouts = null;
    }

    _onCreated(win) {
        const type = win.get_window_type();
        if (type !== Meta.WindowType.NORMAL && type !== Meta.WindowType.DIALOG)
            return;
        const actor = win.get_compositor_private();
        if (!actor)
            return;
        const id = actor.connect('first-frame', () => {
            actor.disconnect(id);
            this._pending.delete(actor);
            this._fit(win);
            this._recheck(() => this._fit(win));
        });
        this._pending.set(actor, id);
    }

    _recheck(callback) {
        for (const ms of RECHECK_MS) {
            const id = GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => {
                this._timeouts.delete(id);
                callback();
                return GLib.SOURCE_REMOVE;
            });
            this._timeouts.add(id);
        }
    }

    // Se a janela já tem o tamanho do encaixe, o Mutter a devolve ao lugar antigo
    // logo depois de o Tiling Assistant movê-la.
    _returnToTile(win) {
        if (!win.isTiled || !win.tiledRect || !win.get_compositor_private() || win.minimized || global.display.is_grabbed?.())
            return;

        // tiledRect não desconta as margens configuradas entre as janelas.
        const tile = win.tiledRect.addGaps?.(win.get_work_area_current_monitor(), win.get_monitor()) ?? win.tiledRect;
        const f = win.get_frame_rect();
        const fits = f.width <= tile.width && f.height <= tile.height;
        if (fits && (f.x !== tile.x || f.y !== tile.y))
            win.move_frame(true, tile.x, tile.y);
    }

    _isMaximized(win) {
        if (win.is_maximized)
            return win.is_maximized();
        return win.get_maximized() === Meta.MaximizeFlags.BOTH;
    }

    _fit(win) {
        if (!win.get_compositor_private() || win.minimized || win.is_fullscreen() || this._isMaximized(win))
            return;
        if (!win.allows_move())
            return;

        const wa = win.get_work_area_current_monitor();
        const f = win.get_frame_rect();
        const fits = f.x >= wa.x && f.y >= wa.y &&
            f.x + f.width <= wa.x + wa.width &&
            f.y + f.height <= wa.y + wa.height;
        if (fits)
            return;

        const canResize = win.allows_resize();
        const w = canResize ? Math.min(f.width, wa.width) : f.width;
        const h = canResize ? Math.min(f.height, wa.height) : f.height;
        const x = Math.max(wa.x, Math.min(f.x, wa.x + wa.width - w));
        const y = Math.max(wa.y, Math.min(f.y, wa.y + wa.height - h));

        if (w !== f.width || h !== f.height)
            win.move_resize_frame(false, x, y, w, h);
        else
            win.move_frame(false, x, y);
    }
}
