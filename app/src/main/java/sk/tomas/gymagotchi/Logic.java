package sk.tomas.gymagotchi;

import java.util.Calendar;

/** Kedy má prísť ďalšie upozornenie. Pravidlá sú rovnaké ako v assets/logic.js. */
final class Logic {
    static final int[] MEALS = {510, 690, 840, 990, 1110};

    static long at(long now, int dayOffset, int minute) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(now);
        c.add(Calendar.DAY_OF_MONTH, dayOffset);
        c.set(Calendar.HOUR_OF_DAY, minute / 60);
        c.set(Calendar.MINUTE, minute % 60);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }

    static boolean inSleep(int from, int to, int minute) {
        if (from == to) return false;
        return from < to ? minute >= from && minute < to : minute >= from || minute < to;
    }

    static boolean hungry(boolean[] on, long lastFood, long now) {
        long prev = at(now, 0, 0), deadline = 0;
        for (int i = 0; i < MEALS.length; i++) {
            long t = at(now, 0, MEALS[i]);
            if (!on[i] || t > now) continue;
            if (deadline != 0) prev = deadline;
            deadline = t;
        }
        return deadline != 0 && lastFood <= prev;
    }

    /** Najbližší termín po čase now, alebo 0. Zoznam minút dňa, ktoré padnú do spánku, sa preskočí. */
    static long next(int[] minutes, int sleepFrom, int sleepTo, long now) {
        long best = 0;
        for (int day = 0; day <= 1; day++) {
            for (int m : minutes) {
                if (inSleep(sleepFrom, sleepTo, m)) continue;
                long t = at(now, day, m);
                if (t > now && (best == 0 || t < best)) best = t;
            }
        }
        return best;
    }

    static int[] waterSlots(int from, int to, int every) {
        if (to < from) to += 24;
        int[] slots = new int[(to - from) / Math.max(1, every) + 1];
        for (int i = 0; i < slots.length; i++) slots[i] = ((from + i * Math.max(1, every)) % 24) * 60;
        return slots;
    }
}
