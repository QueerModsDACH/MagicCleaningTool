// ==UserScript==
// @name         Magic Cleaning Tool
// @description  Ein Tool, das die Moderation auf Twitch erleichtert
// @namespace    Magic Cleaning Tool …for a little better World
// @version      26.12.6.4
// @match        *://www.twitch.tv/*
// @run-at       document-idle
// @author       QueerModsDACH - The original code is from victornpb - Inspired by Bann-Hammer (by RaidHammer)
// @homepageURL  https://github.com/QueerModsDACH/MagicCleaningTool
// @supportURL   https://github.com/QueerModsDACH/MagicCleaningTool/issues
// @license      MIT
// ==/UserScript==
/* jshint esversion: 8 */
(function () {
    'use strict';
    // ##### ALLGEMEINE ANWENDUNGSKONFIGURATION ###################################
    const myVersion = '26.12.6.4';
    const LOGPREFIX = '[QMD_MCT]\u25B6 ';
    const BROWSER_STORAGE_PREFIX = '_QMD_';
    const QMD_DATABASE_NAME = 'QMD_MagicCleaningTool';
    const QMD_DATABASE_VERSION = 1;
    const QMD_DATABASE_STORE = 'values';
    const QMD_EXPORT_FORMAT = 'qmd-mct-export';
    const QMD_EXPORT_VERSION = 3;
    const QMD_ACTION_BAN = 'ban';
    const QMD_ACTION_UNBAN = 'unban';
    // Gegenaktionen in der jeweils anderen Listenart steuern.
    const unbanButtonInBanAction = false;
    const banButtonInUnbanAction = false;
    const QMD_STORAGE_STATE_BAN = 'banlist';
    const QMD_STORAGE_STATE_UNBAN = 'unbanlist';
    const QMD_STORAGE_PROCESSED = 'processed';
    const QMD_STORAGE_SKIPPED = 'skipped';
    let qmdStorageError = null;
    let qmdDatabasePromise = null;
    let qmdStorageReadyPromise = null;
    let qmdStorageWritePromise = Promise.resolve();
    const qmdMemoryStore = new Map();
    const MOD_MENU_VISIBILITY_STORAGE_KEY = 'visibility_of_mod_menu';
    const QUICK_CHECK_AUTO_STORAGE_KEY = 'quick_check_auto';
    const defaultBanReason = 'Ban by QMD list';
    const urlBannlisten = 'https://github.com/QueerModsDACH/Listen';
    const WHITELISTED_BOTS_URL = 'https://raw.githubusercontent.com/QueerModsDACH/Listen/refs/heads/main/WHITELISTED_bots.txt';
    const WHITELISTED_USER_URL = 'https://raw.githubusercontent.com/QueerModsDACH/Listen/refs/heads/main/WHITELISTED_user.txt';
    let whitelistPromise = null;
    let whitelistUsers = new Set();
    // ##### ZENTRALE KONFIGURATION DER LISTENBUTTONS #############################
    // Anzahl der Listenbuttons pro Zeile.
    const LIST_BUTTONS_PER_ROW = 4;
    // Maximale Anzahl sichtbarer Einträge im Listenfenster. Die vollständige queueList bleibt trotzdem erhalten.
    const MAX_VISIBLE_LIST_ITEMS = 250;
    // Gemeinsame Basis-URL aller externen Listen.
    const Listen_rawURL = 'https://raw.githubusercontent.com/QueerModsDACH/Listen/refs/heads/main/';
    // ----------------------------------------------------------------------------
    // Button 01
    const Button_01_IdClass = 'Button_01';
    const Button_01_Text = 'follow bot (pleb)\n( QMD-List )';
    const Button_01_BanReason = 'follow BOT (QMD-List)';
    const Button_01_ListSaveSuffix = '_LIST_qmd_follow_bot_COMPILED_pleb';
    const Button_01_AltText = 'Importiert die QMD-follow-bot-COMPILED-pleb-Liste';
    const Button_01_FileName = 'LIST_qmd_follow_bot_COMPILED_pleb.txt';
    const Button_01_URL = `${Listen_rawURL}${Button_01_FileName}`;
    const Button_01_Action = 'ban';
    // Button 02
    const Button_02_IdClass = 'Button_02';
    const Button_02_Text = 'hostile Troll (pleb)\n( QMD-List )';
    const Button_02_BanReason = 'hostile Troll (QMD-List)';
    const Button_02_ListSaveSuffix = '_LIST_qmd_hostile_troll_COMPILED_pleb';
    const Button_02_AltText = 'Importiert die QMD-hostile-Troll-COMPILED-pleb-Liste';
    const Button_02_FileName = 'LIST_qmd_hostile_troll_COMPILED_pleb.txt';
    const Button_02_URL = `${Listen_rawURL}${Button_02_FileName}`;
    const Button_02_Action = 'ban';
    // Button 03
    const Button_03_IdClass = 'Button_03';
    const Button_03_Text = 'just another Troll (pleb)\n( QMD-List )';
    const Button_03_BanReason = 'just another Troll (QMD-List)';
    const Button_03_ListSaveSuffix = '_LIST_qmd_just_another_troll_COMPILED_pleb';
    const Button_03_AltText = 'Importiert die QMD-just-another-troll-COMPILED-pleb-Liste';
    const Button_03_FileName = 'LIST_qmd_just_another_troll_COMPILED_pleb.txt';
    const Button_03_URL = `${Listen_rawURL}${Button_03_FileName}`;
    const Button_03_Action = 'ban';
    // Button 04
    const Button_04_IdClass = 'Button_04';
    const Button_04_Text = 'suspect (pleb)\n( QMD-List )';
    const Button_04_BanReason = 'suspect (QMD-List)';
    const Button_04_ListSaveSuffix = '_LIST_qmd_suspect_COMPILED_pleb';
    const Button_04_AltText = 'Importiert die QMD-Suspect-COMPILED-pleb-Liste';
    const Button_04_FileName = 'LIST_qmd_suspect_COMPILED_pleb.txt';
    const Button_04_URL = `${Listen_rawURL}${Button_04_FileName}`;
    const Button_04_Action = 'ban';
    // Button 05
    const Button_05_IdClass = 'Button_05';
    const Button_05_Text = '5B2Z Bots @240505 (pleb)\n( QMD-List )';
    const Button_05_BanReason = '5B2Z-BOT @240505 (QMD-List)';
    const Button_05_ListSaveSuffix = '_LIST_5B2Z_20240505_COMPILED_pleb';
    const Button_05_AltText = 'Importiert die QMD-5B2Z-COMPILED-pleb-Liste (Bots, die alle am 05.05.2024 erstellt wurden)';
    const Button_05_FileName = 'LIST_5B2Z_20240505_COMPILED_pleb.txt';
    const Button_05_URL = `${Listen_rawURL}${Button_05_FileName}`;
    const Button_05_Action = 'ban';
    // Button 06
    const Button_06_IdClass = 'Button_06';
    const Button_06_Text = 'NONexistent (all)\n…for testing purposes only…';
    const Button_06_BanReason = 'NONexistent BOT (QMD-List)';
    const Button_06_ListSaveSuffix = '_List_NONexistent_COMPILED_ALL';
    const Button_06_AltText = 'Importiert die NONexistent-COMPILED-ALL-Liste';
    const Button_06_FileName = 'List_NONexistent_COMPILED_ALL.txt';
    const Button_06_URL = `${Listen_rawURL}${Button_06_FileName}`;
    const Button_06_Action = 'ban';
    // Button 07
    const Button_07_IdClass = 'Button_07';
    const Button_07_Text = 'well known bots (pleb)\n(derived from twitchbotsnbigots)';
    const Button_07_BanReason = 'well known BOT (QMD-List derived from twitchbotsnbigots)';
    const Button_07_ListSaveSuffix = '_LIST_twitchbotsnbigots_COMPILED_pleb';
    const Button_07_AltText = 'Importiert die twitchbotsnbigots-COMPILED-pleb-Liste';
    const Button_07_FileName = 'LIST_twitchbotsnbigots_COMPILED_pleb.txt';
    const Button_07_URL = `${Listen_rawURL}${Button_07_FileName}`;
    const Button_07_Action = 'ban';
    // Button 08
    const Button_08_IdClass = 'Button_08';
    const Button_08_Text = 'well known bots (pleb)\n(derived from Twitch Insights)';
    const Button_08_BanReason = 'well known BOT (QMD-List derived from TwitchInsights)';
    const Button_08_ListSaveSuffix = '_LIST_TwitchInsights_COMPILED_pleb';
    const Button_08_AltText = 'Importiert die Twitch-Insights-COMPILED-pleb-Liste';
    const Button_08_FileName = 'LIST_TwitchInsights_COMPILED_pleb.txt';
    const Button_08_URL = `${Listen_rawURL}${Button_08_FileName}`;
    const Button_08_Action = 'ban';
    // Button 09
    const Button_09_IdClass = 'Button_09';
    const Button_09_Text = 'follower bots (pleb)\n(derived from isds list)';
    const Button_09_BanReason = 'follower BOT (QMD-List derived from isds)';
    const Button_09_ListSaveSuffix = '_LIST_isds_follower_bot_COMPILED_pleb';
    const Button_09_AltText = 'Importiert die isds-follower-bot-COMPILED-pleb-Liste';
    const Button_09_FileName = 'LIST_isds_follower_bot_COMPILED_pleb.txt';
    const Button_09_URL = `${Listen_rawURL}${Button_09_FileName}`;
    const Button_09_Action = 'ban';
    // Button 10
    const Button_10_IdClass = 'Button_10';
    const Button_10_Text = 'Troll (pleb)\n(derived from isds list)';
    const Button_10_BanReason = 'Troll (QMD-List derived from isds)';
    const Button_10_ListSaveSuffix = '_LIST_isds_troll_COMPILED_pleb';
    const Button_10_AltText = 'Importiert die isds-troll-COMPILED-pleb-Liste';
    const Button_10_FileName = 'LIST_isds_troll_COMPILED_pleb.txt';
    const Button_10_URL = `${Listen_rawURL}${Button_10_FileName}`;
    const Button_10_Action = 'ban';
    // Button 11
    const Button_11_IdClass = 'Button_11';
    const Button_11_Text = 'viewer bots (pleb)\n(derived from isds list)';
    const Button_11_BanReason = 'viewer BOT (QMD-List derived from isds)';
    const Button_11_ListSaveSuffix = '_LIST_isds_viewer_bot_COMPILED_pleb';
    const Button_11_AltText = 'Importiert die isds-viewer-bot-COMPILED-pleb-Liste';
    const Button_11_FileName = 'LIST_isds_viewer_bot_COMPILED_pleb.txt';
    const Button_11_URL = `${Listen_rawURL}${Button_11_FileName}`;
    const Button_11_Action = 'ban';
    // Button 12
    const Button_12_IdClass = 'Button_12';
    const Button_12_Text = 'unwanted bots (pleb)\n(derived from isds list)';
    const Button_12_BanReason = 'unwanted BOT (QMD-List derived from isds)';
    const Button_12_ListSaveSuffix = '_LIST_isds_unwanted_bots_COMPILED_pleb';
    const Button_12_AltText = 'Importiert die isds-(unwanted)-mad-tos-porn-seller-spam-bot-COMPILED-pleb-Liste';
    const Button_12_FileName = 'LIST_isds_unwanted_bots_COMPILED_pleb.txt';
    const Button_12_URL = `${Listen_rawURL}${Button_12_FileName}`;
    const Button_12_Action = 'ban';
    // Button 13
    const Button_13_IdClass = 'Button_13';
    const Button_13_Text = 'sus troll streamers (Affiliate) 🟣\n( QMD-List )';
    const Button_13_BanReason = 'sus Troll streamer (QMD-List)';
    const Button_13_ListSaveSuffix = '_LIST_qmd_sus_troll_streamers_COMPILED_affiliate';
    const Button_13_AltText = 'Importiert die QMD-sus-troll-streamers-COMPILED-affiliate-Liste';
    const Button_13_FileName = 'LIST_qmd_sus_troll_streamers_COMPILED_affiliate.txt';
    const Button_13_URL = `${Listen_rawURL}${Button_13_FileName}`;
    const Button_13_Action = 'ban';
    // Button 14
    const Button_14_IdClass = 'Button_14';
    const Button_14_Text = 'sus troll streamers (Partner) 🔵\n( QMD-List )';
    const Button_14_BanReason = 'sus Troll streamer (QMD-List)';
    const Button_14_ListSaveSuffix = '_LIST_qmd_sus_troll_streamers_COMPILED_partner';
    const Button_14_AltText = 'Importiert die QMD-sus-troll-streamers-COMPILED-partner-Liste';
    const Button_14_FileName = 'LIST_qmd_sus_troll_streamers_COMPILED_partner.txt';
    const Button_14_URL = `${Listen_rawURL}${Button_14_FileName}`;
    const Button_14_Action = 'ban';
    // Button 15
    const Button_15_IdClass = 'Button_15';
    const Button_15_Text = 'sus troll streamers (Affiliate) 🟣\n(derived from tb/ti/isds list)';
    const Button_15_BanReason = 'sus Troll streamer (QMD-List derived from tb/ti/isds)';
    const Button_15_ListSaveSuffix = '_LIST_tb_ti_isds_COMPILED_affiliate';
    const Button_15_AltText = 'Importiert die tb-ti-isds-COMPILED-affiliate-Liste';
    const Button_15_FileName = 'LIST_tb_ti_isds_COMPILED_affiliate.txt';
    const Button_15_URL = `${Listen_rawURL}${Button_15_FileName}`;
    const Button_15_Action = 'ban';
    // Button 16
    const Button_16_IdClass = 'Button_16';
    const Button_16_Text = 'sus troll streamers (Partner) 🔵\n(derived from tb/ti/isds list)';
    const Button_16_BanReason = 'sus Troll streamer (QMD-List derived from tb/ti/isds)';
    const Button_16_ListSaveSuffix = '_LIST_tb_ti_isds_COMPILED_partner';
    const Button_16_AltText = 'Importiert die tb-ti-isds-COMPILED-partner-Liste';
    const Button_16_FileName = 'LIST_tb_ti_isds_COMPILED_partner.txt';
    const Button_16_URL = `${Listen_rawURL}${Button_16_FileName}`;
    const Button_16_Action = 'ban';
    // Button 17
    const Button_17_IdClass = 'Button_17';
    const Button_17_Text = '/monitor\n …function coming soon…';
    const Button_17_BanReason = 'MONITOR-List (QMD-List)';
    const Button_17_ListSaveSuffix = '_MONITOR_List';
    const Button_17_AltText = 'Importiert die MONITOR-Liste';
    const Button_17_FileName = 'monitor.txt';
    const Button_17_URL = `${Listen_rawURL}${Button_17_FileName}`;
    // TODO: Diese Aktion soll später zu "monitor" geändert werden.
    const Button_17_Action = 'ban';
    // Button 18
    const Button_18_IdClass = 'Button_18';
    const Button_18_Text = 'UNBAN …';
    const Button_18_BanReason = 'UNBAN-List (QMD-UNBAN-List)';
    const Button_18_ListSaveSuffix = '_UNBAN_List';
    const Button_18_AltText = 'Importiert die UNBAN-Liste';
    const Button_18_FileName = 'UNBANLIST.txt';
    const Button_18_URL = `${Listen_rawURL}${Button_18_FileName}`;
    const Button_18_Action = 'unban';
    // Button 19
    const Button_19_IdClass = 'Button_19';
    const Button_19_Text = 'UNBAN\n⚪ Whitelisted User ⚪';
    const Button_19_BanReason = 'Whitelisted User (QMD-UNBAN-List)';
    const Button_19_ListSaveSuffix = '_WHITELISTED_user';
    const Button_19_AltText = 'Importiert die UNBAN-Liste für Whitelisted User';
    const Button_19_FileName = 'WHITELISTED_user.txt';
    const Button_19_URL = `${Listen_rawURL}${Button_19_FileName}`;
    const Button_19_Action = 'unban';
    // Button 20
    const Button_20_IdClass = 'Button_20';
    const Button_20_Text = 'UNBAN\n⚪ Whitelisted Bots ⚪';
    const Button_20_BanReason = 'Whitelisted Bots (QMD-UNBAN-List)';
    const Button_20_ListSaveSuffix = '_WHITELISTED_bots';
    const Button_20_AltText = 'Importiert die UNBAN-Liste für Whitelisted Bots';
    const Button_20_FileName = 'WHITELISTED_bots.txt';
    const Button_20_URL = `${Listen_rawURL}${Button_20_FileName}`;
    const Button_20_Action = 'unban';
    // Zentrale Zusammenfassung aller Listenbutton-Konfigurationen.
    const LIST_BUTTONS = [
        { number: '01', saveSuffix: Button_01_ListSaveSuffix, id: Button_01_IdClass, className: Button_01_IdClass, text: Button_01_Text, altText: Button_01_AltText,
            fileName: Button_01_FileName, url: Button_01_URL, banReason: Button_01_BanReason, action: Button_01_Action, placeholder: false },
        { number: '02', saveSuffix: Button_02_ListSaveSuffix, id: Button_02_IdClass, className: Button_02_IdClass, text: Button_02_Text, altText: Button_02_AltText,
            fileName: Button_02_FileName, url: Button_02_URL, banReason: Button_02_BanReason, action: Button_02_Action, placeholder: false },
        { number: '03', saveSuffix: Button_03_ListSaveSuffix, id: Button_03_IdClass, className: Button_03_IdClass, text: Button_03_Text, altText: Button_03_AltText,
            fileName: Button_03_FileName, url: Button_03_URL, banReason: Button_03_BanReason, action: Button_03_Action, placeholder: false },
        { number: '04', saveSuffix: Button_04_ListSaveSuffix, id: Button_04_IdClass, className: Button_04_IdClass, text: Button_04_Text, altText: Button_04_AltText,
            fileName: Button_04_FileName, url: Button_04_URL, banReason: Button_04_BanReason, action: Button_04_Action, placeholder: false },
        { number: '05', saveSuffix: Button_05_ListSaveSuffix, id: Button_05_IdClass, className: Button_05_IdClass, text: Button_05_Text, altText: Button_05_AltText,
            fileName: Button_05_FileName, url: Button_05_URL, banReason: Button_05_BanReason, action: Button_05_Action, placeholder: false },
        { number: '06', saveSuffix: Button_06_ListSaveSuffix, id: Button_06_IdClass, className: Button_06_IdClass, text: Button_06_Text, altText: Button_06_AltText,
            fileName: Button_06_FileName, url: Button_06_URL, banReason: Button_06_BanReason, action: Button_06_Action, placeholder: true },
        { number: '07', saveSuffix: Button_07_ListSaveSuffix, id: Button_07_IdClass, className: Button_07_IdClass, text: Button_07_Text, altText: Button_07_AltText,
            fileName: Button_07_FileName, url: Button_07_URL, banReason: Button_07_BanReason, action: Button_07_Action, placeholder: false },
        { number: '08', saveSuffix: Button_08_ListSaveSuffix, id: Button_08_IdClass, className: Button_08_IdClass, text: Button_08_Text, altText: Button_08_AltText,
            fileName: Button_08_FileName, url: Button_08_URL, banReason: Button_08_BanReason, action: Button_08_Action, placeholder: false },
        { number: '09', saveSuffix: Button_09_ListSaveSuffix, id: Button_09_IdClass, className: Button_09_IdClass, text: Button_09_Text, altText: Button_09_AltText,
            fileName: Button_09_FileName, url: Button_09_URL, banReason: Button_09_BanReason, action: Button_09_Action, placeholder: false },
        { number: '10', saveSuffix: Button_10_ListSaveSuffix, id: Button_10_IdClass, className: Button_10_IdClass, text: Button_10_Text, altText: Button_10_AltText,
            fileName: Button_10_FileName, url: Button_10_URL, banReason: Button_10_BanReason, action: Button_10_Action, placeholder: false },
        { number: '11', saveSuffix: Button_11_ListSaveSuffix, id: Button_11_IdClass, className: Button_11_IdClass, text: Button_11_Text, altText: Button_11_AltText,
            fileName: Button_11_FileName, url: Button_11_URL, banReason: Button_11_BanReason, action: Button_11_Action, placeholder: false },
        { number: '12', saveSuffix: Button_12_ListSaveSuffix, id: Button_12_IdClass, className: Button_12_IdClass, text: Button_12_Text, altText: Button_12_AltText,
            fileName: Button_12_FileName, url: Button_12_URL, banReason: Button_12_BanReason, action: Button_12_Action, placeholder: false },
        { number: '13', saveSuffix: Button_13_ListSaveSuffix, id: Button_13_IdClass, className: Button_13_IdClass, text: Button_13_Text, altText: Button_13_AltText,
            fileName: Button_13_FileName, url: Button_13_URL, banReason: Button_13_BanReason, action: Button_13_Action, placeholder: false },
        { number: '14', saveSuffix: Button_14_ListSaveSuffix, id: Button_14_IdClass, className: Button_14_IdClass, text: Button_14_Text, altText: Button_14_AltText,
            fileName: Button_14_FileName, url: Button_14_URL, banReason: Button_14_BanReason, action: Button_14_Action, placeholder: false },
        { number: '15', saveSuffix: Button_15_ListSaveSuffix, id: Button_15_IdClass, className: Button_15_IdClass, text: Button_15_Text, altText: Button_15_AltText,
            fileName: Button_15_FileName, url: Button_15_URL, banReason: Button_15_BanReason, action: Button_15_Action, placeholder: false },
        { number: '16', saveSuffix: Button_16_ListSaveSuffix, id: Button_16_IdClass, className: Button_16_IdClass, text: Button_16_Text, altText: Button_16_AltText,
            fileName: Button_16_FileName, url: Button_16_URL, banReason: Button_16_BanReason, action: Button_16_Action, placeholder: false },
        { number: '17', saveSuffix: Button_17_ListSaveSuffix, id: Button_17_IdClass, className: Button_17_IdClass, text: Button_17_Text, altText: Button_17_AltText,
            fileName: Button_17_FileName, url: Button_17_URL, banReason: Button_17_BanReason, action: Button_17_Action, placeholder: true },
        { number: '18', saveSuffix: Button_18_ListSaveSuffix, id: Button_18_IdClass, className: Button_18_IdClass, text: Button_18_Text, altText: Button_18_AltText,
            fileName: Button_18_FileName, url: Button_18_URL, banReason: Button_18_BanReason, action: Button_18_Action, placeholder: true },
        { number: '19', saveSuffix: Button_19_ListSaveSuffix, id: Button_19_IdClass, className: Button_19_IdClass, text: Button_19_Text, altText: Button_19_AltText,
            fileName: Button_19_FileName, url: Button_19_URL, banReason: Button_19_BanReason, action: Button_19_Action, placeholder: false },
        { number: '20', saveSuffix: Button_20_ListSaveSuffix, id: Button_20_IdClass, className: Button_20_IdClass, text: Button_20_Text, altText: Button_20_AltText,
            fileName: Button_20_FileName, url: Button_20_URL, banReason: Button_20_BanReason, action: Button_20_Action, placeholder: false }
    ];
    // Laufzeitstatus der aktuellen Sammelaktion.
    let activeBulkAction = null;
    let lastBulkActionResult = null;
    let automaticQuickCheckPending = false;
    let automaticQuickCheckTimer = null;
    let quickCheckPromise = null;
    const queueList = new Set();
    let activeListAction = null;
    const queueListSources = new Map();
    // Fügt gültige Benutzernamen zur aktuellen Warteschlange hinzu.
    function addUsersToQueue(users, listSuffix = null, shouldRender = true) {
        for (const user of users) {
            const normalizedUser = normalizeUser(user);
            if (!isValidUsername(normalizedUser)) {
                console.warn(LOGPREFIX, `Ungültiger Benutzername wurde ignoriert: ${normalizedUser}`);
                continue;
            }
            queueList.add(normalizedUser);
            if (listSuffix) {
                if (!queueListSources.has(normalizedUser)) {
                    queueListSources.set(normalizedUser, new Set() );
                }
                queueListSources
                    .get(normalizedUser)
                    .add(listSuffix);
            }
        }
        if (shouldRender) {renderList();
        }
    }
    function addUserToQueue(user, listSuffix = null, shouldRender = true) {
        const normalizedUser = normalizeUser(user);
        if (!isValidUsername(normalizedUser)) {
            console.warn(LOGPREFIX, `Ungültiger Benutzername wurde ignoriert: ${normalizedUser}`);
            return;
        }
        queueList.add(normalizedUser);
        if (listSuffix) {
            if (!queueListSources.has(normalizedUser)) {
                queueListSources.set( normalizedUser, new Set() );
            }
            queueListSources
                .get(normalizedUser)
                .add(listSuffix);
        }
        if (shouldRender) {
            renderList();
        }
    }
    const ignoredList = new Set();
    const bannedList = new Set();
    // Aktuell moderierbarer Twitch-Kanal. Der Wert wird nach der Definition der Moderationsprüfung gesetzt.
    let activeChannel = '';
    // Anzeigename des aktuell moderierten Kanals mit ursprünglicher Groß-/Kleinschreibung.
    let activeChannelDisplay = '';
    // Bilder für die Benutzeroberfläche.
    const activateImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/activate.png';
    const modMenuOnImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/modmenu_on.png';
    const modMenuOffImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/modmenu_off.png';
    const minimierenImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/minimieren.png';
    const buttonBackImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_Back_Icon.png';
    const buttonExportImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_Export_Icon.png';
    const buttonImportImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_Import_Icon.png';
    const buttonBanAllImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_BanAll_Icon.png';
    const buttonUnbanAllImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_UnbanAll_Icon.png';
    const buttonCancelImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_Cancel_Icon.png';
    const buttonQuickCheckAutoImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_QuickCheckAuto_Icon.png';
    const buttonQuickCheckOffImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_QuickCheckOff_Icon.png';
    const buttonQuickCheckRunningImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_QuickCheckRunning_Icon.png';
    const buttonCheckpointAutoImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_CheckpointAuto_Icon.png';
    const buttonCheckpointOffImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_CheckpointOff_Icon.png';
    const buttonCheckpointIsBeingCreatedImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_CheckpointIsBeingCreated_Icon.png';
    const buttonViewercardImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_Viewercard_Icon.png';
    const buttonRemoveThisOneImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_RemoveThisOne_Icon.png';
    const buttonUnbanThisOneImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_UnbanThisOne_Icon.png';
    const buttonBanThisOneImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_BanThisOne_Icon.png';
    const buttonCommanderRootImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_CommanderRoot_Icon.png';
    const buttonSullyGnomeImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_SullyGnome_Icon.png';
    const buttonNightBotImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_NightBot_Icon.png';
    const buttonFossabotImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_Fossabot_Icon.png';
    const buttonMooBotImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_MooBot_Icon.png';
    const buttonStreamElementsImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_StreamElements_Icon.png';
    const buttonStreamlabsImage = 'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/My_Streamlabs_Icon.png';
    const themeNormal = '#9146FF';
    const themeTextColor = themeNormal;
    const updateText = 'die Version ist aktuell ツ';
    // Der gespeicherte Sichtbarkeitszustand wird standardmäßig auf "sichtbar" gesetzt.
    let isModMenuVisible = readStorageValue(MOD_MENU_VISIBILITY_STORAGE_KEY, true);
    // Der gespeicherte Quick-Check-Zustand wird standardmäßig auf "automatisch" gesetzt.
    const storedQuickCheckAuto = readStorageValue(QUICK_CHECK_AUTO_STORAGE_KEY, true);
    let isQuickCheckAuto = storedQuickCheckAuto !== false;
    // ##### VERZÖGERUNGEN FÜR TWITCH-AKTIONEN ####################################
    const delay = (time) => new Promise((resolve) => setTimeout(resolve, time));
    function createBulkAction(action) {
        if (!activeListInfo || !activeChannel || queueList.size === 0) {
            return null;
        }
        const users = [...queueList];
        const sources = new Map();
        for (const user of users) {
            sources.set(user, new Set(queueListSources.get(user) || []));
        }
        const listInfo = {
            ...activeListInfo,
            users: new Set(activeListInfo.users),
            completedUsers: new Set(activeListInfo.completedUsers || []),
            skippedUsers: new Set(activeListInfo.skippedUsers || [])
        };
        const {
            completedUsers,
            skippedUsers
        } = getDisjointListState(listInfo);
        return {
            action,
            channel: activeChannel,
            total: users.length,
            listTotal: listInfo.users.size,
            initiallyHandledCount: completedUsers.size + skippedUsers.size,
            listInfo,
            users,
            sources,
            cancelled: false,
            cancelReason: '',
            completed: 0,
            successful: 0,
            skipped: 0,
            failed: 0,
            storageChanges: 0,
            processedUsers: new Set(listInfo.completedUsers || []),
            reopenedUsers: new Set(),
            skippedUsers: new Set(),
            startedAt: Date.now(),
            estimatedRemainingMs: null,
            estimatedRemainingUpdatedAt: 0,
            lastEtaRecalculationAt: 0,
            checkpointTimer: null,
            checkpointDueAt: null,
            isCheckpointPause: false
        };
    }
    function isBulkActionActive(action) {
        return Boolean(
            action &&
            activeBulkAction === action &&
            !action.cancelled
        );
    }
    function isBulkActionCancelled(action) {
        if (!action) {
            return false;
        }
        return Boolean(
            action.cancelled ||
            activeBulkAction !== action ||
            activeChannel !== action.channel ||
            !isCurrentChannelModerated()
        );
    }
    function cancelActiveBulkAction(reason = 'manuell') {
        if (!activeBulkAction) {
            return false;
        }
        activeBulkAction.cancelled = true;
        activeBulkAction.cancelReason = reason;
        requestAutomaticQuickCheck();
        updateBulkActionControls();
        updateListStatus();
        return true;
    }
    function scheduleBulkActionCheckpoint(action) {
        if (
            !checkpointSettingReady ||
            !isCheckpointAuto ||
            !action ||
            action.checkpointTimer !== null
        ) {
            return;
        }
        action.checkpointDueAt =
            Date.now() + AUTO_CHECKPOINT_INTERVAL_MS;
        action.checkpointTimer = window.setTimeout(() => {
            action.checkpointTimer = null;
            action.checkpointDueAt = null;
            if (activeBulkAction !== action || action.cancelled) {
                return;
            }
            action.isCheckpointPause = true;
            updateCheckpointAutoToggle();
            cancelActiveBulkAction(
                'Automatischer Checkpoint nach 30 Minuten; Aktion pausiert'
            );
        }, AUTO_CHECKPOINT_INTERVAL_MS);
    }
    function getCheckpointCountdownText(action) {
        if (!isCheckpointAuto || !action || !Number.isFinite(action.checkpointDueAt) || action.isCheckpointPause) {
            return '';
        }
        const remainingMs = Math.max(0, action.checkpointDueAt - Date.now());
        if (remainingMs < 60 * 1000) {
            const seconds = Math.min(59, Math.max(1, Math.ceil(remainingMs / 1000)));
            return `${seconds} ${seconds === 1 ? 'Sekunde' : 'Sekunden'}`;
        }
        const minutes = Math.ceil(remainingMs / (60 * 1000));
        return `${minutes} ${minutes === 1 ? 'Minute' : 'Minuten'}`;
    }
    function saveBulkActionCheckpoint(action) {
        if (!action || !action.listInfo || !action.listInfo.listSuffix) {
            return;
        }
        const listInfo = action.listInfo;
        const checkpoint = {
            status: 'paused',
            action: listInfo.action,
            channel: action.channel,
            listSuffix: listInfo.listSuffix,
            fileName: listInfo.fileName || '',
            total: action.total,
            completed: action.completed,
            remaining: Math.max(0, action.total - action.completed),
            successful: action.successful,
            skipped: action.skipped,
            failed: action.failed,
            pausedAt: new Date().toISOString(),
            reason: action.cancelReason || 'Sammelaktion pausiert'
        };
        const checkpointKey = getListStorageKey(action.channel, listInfo.action, listInfo.listSuffix, '_checkpoint');
        writeStorageValue(checkpointKey, checkpoint);
        if (activeListInfo && activeListInfo.listSuffix === listInfo.listSuffix && activeListInfo.action === listInfo.action && activeListInfo.channel === action.channel) {
            activeListInfo.checkpointInfo = checkpoint;
        }
    }
    function flushBulkActionStorage(action) {
        if (!action) {
            return;
        }
        const actionChannel = action.channel;
        const listInfo = action.listInfo;
        if (action.action === 'ban') {
            writeStorageValue(`${actionChannel}_banlist`, QMD_bannedUsersStore);
            writeStorageValue(`${actionChannel}_unbanlist`, QMD_unbannedUsersStore);
        }
        if (action.action === 'unban') {
            writeStorageValue(`${actionChannel}_unbanlist`, QMD_unbannedUsersStore);
            writeStorageValue(`${actionChannel}_banlist`, QMD_bannedUsersStore);
        }
        if (!listInfo || !listInfo.listSuffix || action.storageChanges === 0) {
            return;
        }
        const processedStorageKey = getListProcessedStorageKey( actionChannel, { action: listInfo.action, saveSuffix: listInfo.listSuffix } );
        const storedProcessedUsers = new Set( normalizeUserList( readStorageValue(processedStorageKey, []) ) );
        for (const user of action.processedUsers || []) {
            storedProcessedUsers.add(user);
        }
        for (const user of action.reopenedUsers || []) {
            storedProcessedUsers.delete(user);
        }
        writeStorageValue(processedStorageKey, [...storedProcessedUsers] );
        if (action.action !== 'ban') {
            return;
        }
        const skippedStorageKey = getListSkippedStorageKey(actionChannel, {action: listInfo.action, saveSuffix: listInfo.listSuffix});
        const storedSkippedUsers = new Set(normalizeUserList( readStorageValue(skippedStorageKey, []) ) );
        for (const user of action.skippedUsers || []) {
            if (!action.processedUsers.has(user)) {
                storedSkippedUsers.add(user);
            }
        }
        for (const user of action.processedUsers || []) {
            storedSkippedUsers.delete(user);
        }
        writeStorageValue(skippedStorageKey, [...storedSkippedUsers] );
    }
    function saveBulkActionListStatus(action) {
        if (!action || !action.listInfo || !action.listInfo.listSuffix || !action.listInfo.users ) {
            return;
        }
        const completedUsers = new Set([
            ...(action.listInfo.completedUsers || []),
            ...(action.processedUsers || [])
        ]);
        const skippedUsers = new Set([
            ...(action.listInfo.skippedUsers || []),
            ...(action.skippedUsers || [])
        ]);
        for (const user of completedUsers) {
            skippedUsers.delete(user);
        }
        const listInfo = {
            ...action.listInfo,
            users: new Set(action.listInfo.users),
            completedUsers,
            skippedUsers
        };
        const status = buildListStatus(listInfo);
        if (!status) {
            return;
        }
        writeStorageValue(getListStatusStorageKey(action.channel, { action: listInfo.action, saveSuffix: listInfo.listSuffix } ), status);
        const listConfig = LIST_BUTTONS.find( (config) => config.saveSuffix === listInfo.listSuffix && config.action === listInfo.action );
        if (listConfig) {
            applyListStatusToButton(listConfig, status);
        }
    }
    async function finishBulkAction(action) {
        if (activeBulkAction !== action) {
            return;
        }
        if (action.checkpointTimer !== null) {
            window.clearTimeout(action.checkpointTimer);
            action.checkpointTimer = null;
        }
        action.checkpointDueAt = null;
        if (activeListInfo && activeListInfo.users) {
            activeListInfo.completedUsers = new Set([
                ...(activeListInfo.completedUsers || []),
                ...(action.processedUsers || [])
            ]);
            activeListInfo.skippedUsers = new Set([
                ...(activeListInfo.skippedUsers || []),
                ...(action.skippedUsers || [])
            ]);
            for (const user of activeListInfo.completedUsers) {
                activeListInfo.skippedUsers.delete(user);
            }
        }
        let finishError = null;
        try {
            flushBulkActionStorage(action);
            saveBulkActionListStatus(action);
            if (action.cancelled) {
                saveBulkActionCheckpoint(action);
            } else if (action.listInfo?.listSuffix) {
                const checkpointKey = getListStorageKey(action.channel, action.listInfo.action, action.listInfo.listSuffix, '_checkpoint');
                writeStorageValue(checkpointKey, null);
                if (activeListInfo && activeListInfo.listSuffix === action.listInfo.listSuffix && activeListInfo.action === action.listInfo.action && activeListInfo.channel === action.channel) {
                    delete activeListInfo.checkpointInfo;
                }
            }
            await flushStorageWrites();
        } catch (error) {
            finishError = error;
            action.failed++;
            action.cancelled = true;
            action.cancelReason = 'Speicherfehler';
        console.error(LOGPREFIX,'Sammelaktion konnte nicht vollständig gespeichert werden:', error);
        } finally {
            lastBulkActionResult = {
                total: action.users.length,
                cancelled: action.cancelled,
                cancelReason: action.cancelReason,
                completed: action.completed,
                successful: action.successful,
                skipped: action.skipped,
                failed: action.failed,
                finishedAt: Date.now(),
                storageError: finishError
                    ? finishError.message
                    : null
            };
            activeBulkAction = null;
            updateCheckpointAutoToggle();
            if (action.cancelled) {
                renderList();
            } else {
                showListSelectionView();
            }
            updateBulkActionControls();
            updateListStatus();
            requestAutomaticQuickCheck();
        }
        console.info(LOGPREFIX, action.cancelled
            ? `Sammelaktion abgebrochen: ${action.cancelReason || 'unbekannter Grund'}.`
            : 'Sammelaktion abgeschlossen.');
    }
    function getBulkActionStatusText(action) {
        if (!action) {
            return '';
        }
        const total = action.total ?? action.users.length;
        const completed = action.completed;
        const remaining = Math.max(0, total - completed);
        if (action.cancelled) {
            const cancelReason = action.cancelReason ? `Grund: ${action.cancelReason}.` : 'Grund: unbekannt.';
            return [
                'Sammelaktion abgebrochen.',
                cancelReason,
                `${completed.toLocaleString('de-DE')} von ${total.toLocaleString('de-DE')} Einträgen verarbeitet.`,
                `Fehler: ${(action.failed || 0).toLocaleString('de-DE')}.`,
                `${remaining.toLocaleString('de-DE')} Einträge verbleiben.`
            ].join(' ');
        }
        if (completed >= total) {
            const failedText = action.failed > 0 ? ` Fehler: ${ action.failed.toLocaleString('de-DE') }.` : '';
            return [
                'Sammelaktion abgeschlossen.',
                `${ completed.toLocaleString('de-DE') } von ${ total.toLocaleString('de-DE') } Einträgen verarbeitet.`,
                failedText
            ].join(' ');
        }
        return [
            'Sammelaktion läuft.',
            `${completed.toLocaleString('de-DE')} von ${total.toLocaleString('de-DE')} Einträgen verarbeitet.`,
            `${remaining.toLocaleString('de-DE')} Einträge verbleiben.`
        ].join(' ');
    }
    // Führt einen Fetch-Aufruf mit einem Zeitlimit aus.
    async function fetchWithTimeout(url, options = {}, timeout = 10000) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout( () => controller.abort(), timeout);
        try {
            return await fetch(url, {
                ...options,
                signal: controller.signal
            });
        } finally {
            window.clearTimeout(timeoutId);
        }
    }
    // Zentrale Verzögerungswerte in Millisekunden.
    // Werte unter 125 ms sollten vermieden werden, da Twitch-Aktionen dadurch möglicherweise zu schnell nacheinander ausgeführt werden.
    const DELAY_BAN_ACTION = 130;
    const DELAY_UNBAN_ACTION = 130;
    // Ein automatischer Checkpoint pausiert die Aktion; er setzt sie nicht selbstständig fort.
    const CHECKPOINT_AUTO_STORAGE_KEY = 'checkpoint_auto';
    const AUTO_CHECKPOINT_INTERVAL_MS = 120 * 60 * 1000;
    let isCheckpointAuto = true;
    let checkpointSettingReady = false;
    // ##### INDEXEDDB- UND STORAGE-HILFSFUNKTIONEN ###############################
    function storageKey(key) {
        return `${BROWSER_STORAGE_PREFIX}${key}`;
    }
    function getStorageKeyFromPrefixedKey(key) {
        return String(key).startsWith(BROWSER_STORAGE_PREFIX)
            ? String(key).slice(BROWSER_STORAGE_PREFIX.length)
            : String(key);
    }
    function cloneStorageValue(value) {
        if (value === undefined) {
            return undefined;
        }
        try {
            return structuredClone(value);
        } catch (error) {
            return JSON.parse(JSON.stringify(value));
        }
    }
    function openQmdDatabase() {
        if (qmdDatabasePromise) {
            return qmdDatabasePromise;
        }
        qmdDatabasePromise = new Promise((resolve, reject) => {
            if (!('indexedDB' in window)) {
                reject(new Error('IndexedDB wird von diesem Browser nicht unterstützt.'));
                return;
            }
            const request = window.indexedDB.open(QMD_DATABASE_NAME, QMD_DATABASE_VERSION);
            request.onerror = () => {
                reject(
                    request.error || new Error('IndexedDB konnte nicht geöffnet werden.')
                );
            };
            request.onupgradeneeded = () => {
                const database = request.result;
                if (!database.objectStoreNames.contains(QMD_DATABASE_STORE)) {
                    database.createObjectStore(QMD_DATABASE_STORE, { keyPath: 'key' } );
                }
            };
            request.onsuccess = () => {
                const database = request.result;
                database.onversionchange = () => {
                    database.close();
                };
                resolve(database);
            };
        });
        return qmdDatabasePromise;
    }
    function readInitialLocalStorageValues() {
        for (let index = 0; index < localStorage.length; index++) {
            const prefixedKey = localStorage.key(index);
            if (!prefixedKey || !prefixedKey.startsWith(BROWSER_STORAGE_PREFIX) ) {
                continue;
            }
            try {
                const rawValue = localStorage.getItem(prefixedKey);
                if (rawValue === null) {
                    continue;
                }
                qmdMemoryStore.set(
                    getStorageKeyFromPrefixedKey(prefixedKey),
                    JSON.parse(rawValue)
                );
            } catch (error) {
                console.error(LOGPREFIX, `Ungültiger Local-Storage-Wert für "${prefixedKey}":`, error);
            }
        }
    }
    function readAllIndexedDbValues(database) {
        return new Promise((resolve, reject) => {
            const transaction = database.transaction(QMD_DATABASE_STORE, 'readonly');
            const store = transaction.objectStore(QMD_DATABASE_STORE);
            const request = store.getAll();
            request.onerror = () => {
                reject(
                    request.error ||
                    new Error('IndexedDB-Daten konnten nicht gelesen werden.')
                );
            };
            request.onsuccess = () => { resolve(request.result || []); };
        });
    }
    function writeIndexedDbValues(database, values) {
        return new Promise((resolve, reject) => {
            const transaction = database.transaction(QMD_DATABASE_STORE, 'readwrite');
            const store = transaction.objectStore(QMD_DATABASE_STORE);
            transaction.onerror = () => { reject(transaction.error || new Error('IndexedDB-Daten konnten nicht gespeichert werden.') ); };
            transaction.oncomplete = () => { resolve(); };
            for (const [key, value] of values) {
                store.put({key, value: cloneStorageValue(value) });
            }
        });
    }
    function clearIndexedDbValues(database) {
        return new Promise((resolve, reject) => {
            const transaction = database.transaction(QMD_DATABASE_STORE, 'readwrite');
            const store = transaction.objectStore(QMD_DATABASE_STORE);
            transaction.onerror = () => { reject( transaction.error || new Error('IndexedDB-Daten konnten nicht gelöscht werden.') ); };
            transaction.oncomplete = () => { resolve(); };
            store.clear();
        });
    }
    function writeLocalStorageValue(key, value) {
        const prefixedKey = storageKey(key);
        const serializedValue = JSON.stringify(value);
        localStorage.setItem(prefixedKey, serializedValue);
    }
    function setStorageError(error) {
        qmdStorageError = error instanceof Error
            ? error
            : new Error(String(error));
        console.error(LOGPREFIX, 'Persistenter Speicherfehler:', qmdStorageError);
    }
    function getStorageError() {
        return qmdStorageError;
    }
    async function initializeQmdStorage() {
        readInitialLocalStorageValues();
        try {
            const database = await openQmdDatabase();
            const indexedDbValues = await readAllIndexedDbValues(database);
            if (indexedDbValues.length === 0) {
                await writeIndexedDbValues(
                    database,
                    qmdMemoryStore.entries()
                );
            } else {
                qmdMemoryStore.clear();
                for (const record of indexedDbValues) {
                    if (record && typeof record.key === 'string') {
                        qmdMemoryStore.set(record.key, cloneStorageValue(record.value) );
                    }
                }
            }
            console.info(LOGPREFIX,`IndexedDB bereit: ${qmdMemoryStore.size} Speicherwerte geladen.`);
        } catch (error) {
            setStorageError(error);
            console.error(LOGPREFIX,'IndexedDB konnte nicht initialisiert werden. LocalStorage-Fallback wird verwendet:', error);
        }
    }
    qmdStorageReadyPromise = initializeQmdStorage();
    qmdStorageReadyPromise.then(() => {
        isCheckpointAuto = readStorageValue(CHECKPOINT_AUTO_STORAGE_KEY, true) !== false;
        checkpointSettingReady = true;
        updateCheckpointAutoToggle();
        if (activeBulkAction && isCheckpointAuto) {
            scheduleBulkActionCheckpoint(activeBulkAction);
        }
    });
    function queueIndexedDbWrite(key, value) {
        qmdStorageWritePromise = qmdStorageWritePromise
            .then(async () => {
                if (qmdStorageError) {
                    writeLocalStorageValue(key, value);
                    return;
                }
                try {
                    const database = await openQmdDatabase();
                    await writeIndexedDbValues(
                        database,
                        [[key, value]]
                    );
                } catch (error) {
                    setStorageError(error);
                    try {
                        writeLocalStorageValue(key, value);
                        console.warn(LOGPREFIX,`Wert "${key}" wurde ersatzweise in LocalStorage gespeichert.`);
                    } catch (fallbackError) {
                        setStorageError( new Error(`IndexedDB und LocalStorage konnten nicht schreiben: ${fallbackError.message}`) );
                    }
                }
            })
            .catch((error) => {
                setStorageError(error);
                try {
                    writeLocalStorageValue(key, value);
                } catch (fallbackError) {
                    setStorageError(fallbackError);
                }
            });
        return qmdStorageWritePromise;
    }
    function readStorageList(key) {
        const value = readStorageValue(key, []);
        return Array.isArray(value) ? value : [];
    }
    function writeStorageList(key, list) {
        return writeStorageValue(key, list);
    }
    function readStorageValue(key, fallback = null) {
        if (!qmdMemoryStore.has(key)) {
            return fallback;
        }
        return cloneStorageValue( qmdMemoryStore.get(key) );
    }
    function writeStorageValue(key, value) {
        const clonedValue = cloneStorageValue(value);
        qmdMemoryStore.set(key, clonedValue);
        if (qmdStorageError) {
            try {
                writeLocalStorageValue(key, clonedValue);
            } catch (error) {
                setStorageError(error);
                return false;
            }
            return false;
        }
        queueIndexedDbWrite(key, clonedValue);
        return true;
    }
    async function waitForStorageReady() {
        if (qmdStorageReadyPromise) {
            await qmdStorageReadyPromise;
        }
    }
    async function flushStorageWrites() {
        await qmdStorageWritePromise;
        if (qmdStorageError) {
            throw qmdStorageError;
        }
    }
    function normalizeUser(user) {
        return String(user ?? '') .trim() .toLowerCase();
    }
    function isValidUsername(user) {
        const normalizedUser = normalizeUser(user);
        return /^[a-z0-9_]{1,25}$/.test(normalizedUser);
    }
    function parseUserList(value) {
        const lines = Array.isArray(value)
            ? value
            : String(value ?? '').split(/\r?\n/);
        const users = new Set();
        for (const line of lines) {
            const normalizedUser = normalizeUser(line);
            if (isValidUsername(normalizedUser)) {
                users.add(normalizedUser);
            }
        }
        return [...users];
    }
    async function parseUserListFromResponse(response) {
        if (!response || !response.body || typeof response.body.getReader !== 'function') {
            return new Set(parseUserList( await response.text() ) );
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        const users = new Set();
        let pendingText = '';
        const addLine = (line) => {
            const normalizedLine = normalizeUser(line);
            if (normalizedLine && !normalizedLine.startsWith('#') && isValidUsername(normalizedLine) ) {
                users.add(normalizedLine);
            }
        };
        try {
            while (true) {
                const { value, done } = await reader.read();
                if (done) {
                    break;
                }
                pendingText += decoder.decode( value, { stream: true } );
                const lines = pendingText.split(/\r?\n/);
                pendingText = lines.pop() || '';
                for (const line of lines) {
                    addLine(line);
                }
            }
            pendingText += decoder.decode();
            if (pendingText) {
                addLine(pendingText);
            }
        } finally {
            reader.releaseLock();
        }
        return users;
    }
    function normalizeUserList(list) {
        if (!Array.isArray(list)) {
            return [];
        }
        const users = new Set();
        for (const user of list) {
            const normalizedUser = normalizeUser(user);
            if (isValidUsername(normalizedUser)) {
                users.add(normalizedUser);
            }
        }
        return [...users];
    }
    function getListActionStorageName(action) {
        return action === QMD_ACTION_UNBAN ? QMD_STORAGE_STATE_UNBAN : QMD_STORAGE_STATE_BAN;
    }
    function getListStorageKey(channel, action, listSuffix, extraSuffix = '') {
        const actionStorageName = getListActionStorageName(action);
        return `${channel}_${actionStorageName}${listSuffix}${extraSuffix}`;
    }
    function addUserToListStorage(channel, action, listSuffix, user, extraSuffix = '') {
        const normalizedUser = normalizeUser(user);
        if (!channel || !isValidUsername(normalizedUser) ) {
            return false;
        }
        const storageKeyName = getListStorageKey(channel, action, listSuffix, extraSuffix);
        const storedUsers = new Set( normalizeUserList( readStorageValue(storageKeyName, []) ) );
        storedUsers.add(normalizedUser);
        return writeStorageValue(storageKeyName, [...storedUsers] );
    }
    function getListStatusStorageKey(channel, listConfig) {
        return getListStorageKey(
            channel,
            listConfig.action,
            listConfig.saveSuffix,
            '_status'
        );
    }
    function getListProcessedStorageKey(channel, listConfig) {
        return getListStorageKey(
            channel,
            listConfig.action,
            listConfig.saveSuffix,
            `_${QMD_STORAGE_PROCESSED}`
        );
    }
    function getListSkippedStorageKey(channel, listConfig) {
        return getListStorageKey(
            channel,
            listConfig.action,
            listConfig.saveSuffix,
            `_${QMD_STORAGE_SKIPPED}`
        );
    }
    function migrateLegacyListStatusKey(channel, listConfig) {
        const newProcessedKey = getListProcessedStorageKey(channel, listConfig);
        const newSkippedKey = getListSkippedStorageKey(channel, listConfig);
        const legacyProcessedKey = getListStorageKey(channel, listConfig.action, listConfig.saveSuffix);
        const legacyProcessedValue = readStorageValue(legacyProcessedKey, null);
        if (!qmdMemoryStore.has(newProcessedKey) && Array.isArray(legacyProcessedValue) && legacyProcessedValue.length > 0) {
            const normalizedLegacyUsers = normalizeUserList(legacyProcessedValue);
            if (normalizedLegacyUsers.length > 0) {
                writeStorageValue(newProcessedKey, normalizedLegacyUsers);
            }
        }
        const legacySkippedKey = getListStorageKey(channel, listConfig.action, listConfig.saveSuffix, '_skipped');
        const legacySkippedValue = readStorageValue(legacySkippedKey, null);
        if (!qmdMemoryStore.has(newSkippedKey) && Array.isArray(legacySkippedValue) && legacySkippedValue.length > 0) {
            const normalizedLegacySkippedUsers = normalizeUserList(legacySkippedValue);
            if (normalizedLegacySkippedUsers.length > 0) {
                writeStorageValue(newSkippedKey, normalizedLegacySkippedUsers);
            }
        }
    }
    // Erzeugt überschneidungsfreie Statusmengen für eine Liste.
    function getDisjointListState(listInfo) {
        if (!listInfo || !listInfo.users) {
            return { completedUsers: new Set(), skippedUsers: new Set() };
        }
        const completedUsers = new Set( [...(listInfo.completedUsers || [])] .filter((user) => listInfo.users.has(user)) );
        const skippedUsers = new Set( [...(listInfo.skippedUsers || [])] .filter( (user) => listInfo.users.has(user) && !completedUsers.has(user) ) );
        return {completedUsers, skippedUsers};
    }
    // Erstellt einen einheitlichen gespeicherten Status für eine Liste.
    function buildListStatus(listInfo) {
        if (!listInfo || !listInfo.users) {
            return null;
        }
        const {completedUsers, skippedUsers} = getDisjointListState(listInfo);
        const total = listInfo.users.size;
        const processed = completedUsers.size + skippedUsers.size;
        const remaining = Math.max(0, total - processed);
        const percentage = total === 0 ? 100 : (processed / total) * 100;
        return {
            status: total === 0
                ? 'empty'
                : remaining === 0
                    ? 'complete'
                    : processed > 0
                        ? 'partial'
                        : 'open',
            total,
            processed,
            remaining,
            percentage,
            action: listInfo.action,
            listSuffix: listInfo.listSuffix,
            fileName: listInfo.fileName,
            checkedAt: new Date().toISOString()
        };
    }
    // Speichert und aktualisiert den aktuellen Status einer Liste.
    function saveListInfoStatus(channel, listInfo) {
        if (!channel || !listInfo || !listInfo.listSuffix) {
            return;
        }
        const status = buildListStatus(listInfo);
        if (!status) {
            return;
        }
        const storageKeyName = getListStatusStorageKey(channel, {action: listInfo.action, saveSuffix: listInfo.listSuffix});
        writeStorageValue(storageKeyName, status);
        const listConfig = LIST_BUTTONS.find((config) => config.saveSuffix === listInfo.listSuffix && config.action === listInfo.action);
        if (listConfig) {
            applyListStatusToButton(listConfig, status);
        }
    }
    // Ermittelt die CSS-Klasse für den Bearbeitungsstatus einer Liste.
    function getListStatusClass(status) {
        if (!status || status.status === 'unknown') {
            return 'qmd-status-unknown';
        }
        if (status.status === 'open' && Number(status.total) === 0) {
            return 'qmd-status-unknown';
        }
        if (status.status === 'error') {
            return 'qmd-status-error';
        }
        if (status.status === 'empty') {
            return 'qmd-status-empty';
        }
        if (status.percentage >= 100) {
            return 'qmd-status-complete';
        }
        if (status.percentage > 0) {
            return 'qmd-status-partial';
        }
        return 'qmd-status-open';
    }
    // Formatiert einen gespeicherten Zeitstempel für die Anzeige.
    function formatListStatusDate(value) {
        if (!value) {
            return 'noch nicht geprüft';
        }
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return 'unbekannter Zeitpunkt';
        }
        return date.toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' } );
    }
    // Erzeugt die Beschreibung des Bearbeitungsstatus einer Liste.
    function getListStatusDescription(status) {
        if (!status) {
            return 'Noch nicht geprüft';
        }
        if (status.status === 'unknown') {
            return 'Noch nicht geprüft';
        }
        if (status.status === 'error') {
            return `Fehler: ${status.error || 'Liste konnte nicht geprüft werden'}`;
        }
        if (status.status === 'empty') {
            return ['Liste ist leer', `Zuletzt geprüft: ${formatListStatusDate(status.checkedAt)}` ].join(' · ');
        }
        const processed = Number(status.processed) || 0;
        const total = Number(status.total) || 0;
        const remaining = Number(status.remaining) || 0;
        const percentage = Number(status.percentage) || 0;
        return [
            `${processed.toLocaleString('de-DE')} von`,
            `${total.toLocaleString('de-DE')} bearbeitet`,
            `(${percentage.toFixed(1).replace('.', ',')} %)`,
            `${remaining.toLocaleString('de-DE')} offen`,
            `Zuletzt geprüft: ${formatListStatusDate(status.checkedAt)}`
        ].join(' ');
    }
    // Überträgt den gespeicherten Listenstatus auf den jeweiligen Button.
    function applyListStatusToButton(listConfig, status) {
        const button = d.querySelector( `#${listConfig.id}` );
        if (!button) {
            return;
        }
        const statusClasses = ['qmd-list-status', 'qmd-status-unknown', 'qmd-status-empty', 'qmd-status-open', 'qmd-status-partial', 'qmd-status-complete', 'qmd-status-error'];
        button.classList.remove(...statusClasses);
        button.classList.add('qmd-list-status', getListStatusClass(status) );
        const description = getListStatusDescription(status);
        const baseTitle = listConfig.placeholder
            ? `${listConfig.altText} – noch nicht verfügbar`
            : listConfig.altText;
        button.title = `${baseTitle}\n${description}`;
        button.setAttribute('aria-label', `${listConfig.text} – ${description}` );
    }
    // Stellt die gespeicherten Statusinformationen aller Listen wieder her.
    function restoreListStatuses() {
        if (!activeChannel) {
            return;
        }
        LIST_BUTTONS.forEach((listConfig) => {
            if (listConfig.placeholder) {
                return;
            }
            migrateLegacyListStatusKey( activeChannel, listConfig );
            const status = readStorageValue(getListStatusStorageKey(activeChannel, listConfig), null);
            applyListStatusToButton(listConfig, status);
        });
    }
    // Prüft eine einzelne externe Liste auf ihren Bearbeitungsstand.
    async function checkSingleListStatus(listConfig, channel) {
        const checkedAt = new Date().toISOString();
        try {
            const controller = new AbortController();
            const timeoutId = window.setTimeout(() => controller.abort(), 10000);
            let sourceUsers;
            try {
                const response = await fetch(
                    listConfig.url,
                    {
                        cache: 'no-store',
                        signal: controller.signal
                    }
                );
                if (!response.ok) {
                    throw new Error(`HTTP-Fehler ${response.status}`);
                }
                sourceUsers = await parseUserListFromResponse(response);
            } finally {
                window.clearTimeout(timeoutId);
            }
            const processedUsers = new Set(
                normalizeUserList(
                    readStorageValue(
                        getListProcessedStorageKey(channel, listConfig),
                        []
                    )
                )
            );
            const skippedUsers = new Set(
                listConfig.action === 'ban'
                ? normalizeUserList(
                    readStorageValue(
                        getListSkippedStorageKey(channel, listConfig),
                        []
                    )
                )
                : []
            );
            for (const user of processedUsers) {
                skippedUsers.delete(user);
            }
            const completedUsers = new Set([
                ...processedUsers,
                ...skippedUsers
            ]);
            const total = sourceUsers.size;
            let processed = 0;
            for (const user of sourceUsers) {
                if (completedUsers.has(user)) {
                    processed++;
                }
            }
            const remaining = Math.max(0, total - processed);
            const percentage = total === 0 ? 100 : (processed / total) * 100;
            const status = {
                status: total === 0
                    ? 'empty'
                    : percentage >= 100
                        ? 'complete'
                        : percentage > 0
                            ? 'partial'
                            : 'open',
                total,
                processed,
                remaining,
                percentage,
                action: listConfig.action,
                listSuffix: listConfig.saveSuffix,
                fileName: listConfig.fileName,
                checkedAt
            };
            writeStorageValue(getListStatusStorageKey(channel, listConfig), status);
            return {listConfig, status};
        } catch (error) {
            console.error(LOGPREFIX, `Quick check für ${listConfig.fileName} fehlgeschlagen:`, error);
            const status = {
                status: 'error',
                total: 0,
                processed: 0,
                remaining: 0,
                percentage: 0,
                action: listConfig.action,
                listSuffix: listConfig.saveSuffix,
                fileName: listConfig.fileName,
                checkedAt,
                error: error.message
            };
            writeStorageValue(getListStatusStorageKey(channel, listConfig), status);
            return {listConfig, status};
        }
    }
    // Prüft den Bearbeitungsstand aller verfügbaren externen Listen.
    async function quickCheckLists() {
        if (activeBulkAction) {
            console.warn(LOGPREFIX, 'Quick check blockiert: Eine Sammelaktion läuft noch.');
            return;
        }
        if (!activeChannel) {
            console.warn(LOGPREFIX, 'Quick check blockiert: Kein aktiver Kanal.');
            return;
        }
        if (!isCurrentChannelModerated()) {
            console.warn(LOGPREFIX, 'Quick check blockiert: Der aktuelle Kanal ist nicht moderierbar.');
            automaticQuickCheckPending = true;
            return;
        }
        if (quickCheckPromise) {
            return quickCheckPromise;
        }
        const activeLists = LIST_BUTTONS.filter( (listConfig) => !listConfig.placeholder );
        if (activeLists.length === 0) {
            return;
        }
        quickCheckPromise = (async () => {
            const checkedChannel = activeChannel;
            try {
                await waitForStorageReady();
                for (const listConfig of activeLists) {
                    if (activeChannel !== checkedChannel) {
                        console.info(LOGPREFIX, 'Quick check wegen Kanalwechsel beendet.');
                        return;
                    }
                    if (!isCurrentChannelModerated()) {
                        console.info(LOGPREFIX,'Quick check wegen vorübergehend fehlendem Moderationskontext pausiert.');
                        automaticQuickCheckPending = true;
                        return;
                    }
                    const result = await checkSingleListStatus(listConfig, checkedChannel);
                    if (activeChannel !== checkedChannel) {
                        return;
                    }
                    applyListStatusToButton(result.listConfig, result.status);
                    await delay(0);
                }
            } catch (error) {
                console.error(LOGPREFIX,'Quick check konnte nicht vollständig ausgeführt werden:', error);
                automaticQuickCheckPending = true;
            } finally {
                quickCheckPromise = null;
                updateQuickCheckAutoToggle();
                if (isQuickCheckAuto && automaticQuickCheckPending && activeChannel && isCurrentChannelModerated()) {
                    window.setTimeout(
                        runPendingAutomaticQuickCheck,
                        250
                    );
                }
            }
        })();
        updateQuickCheckAutoToggle();
        return quickCheckPromise;
    }
    function runPendingAutomaticQuickCheck() {
        if (!isQuickCheckAuto) {
            automaticQuickCheckPending = false;
            return;
        }
        if (!automaticQuickCheckPending || activeBulkAction || quickCheckPromise || !activeChannel || !isCurrentChannelModerated() ) {
            return;
        }
        automaticQuickCheckPending = false;
        quickCheckLists().catch((error) => {
            console.error(LOGPREFIX, 'Automatischer Quick Check fehlgeschlagen:', error);
            automaticQuickCheckPending = true;
        });
    }
    function requestAutomaticQuickCheck() {
        if (!isQuickCheckAuto) {
            automaticQuickCheckPending = false;
            if (automaticQuickCheckTimer !== null) {
                window.clearTimeout(automaticQuickCheckTimer);
                automaticQuickCheckTimer = null;
            }
            return;
        }
        automaticQuickCheckPending = true;
        if (automaticQuickCheckTimer !== null || quickCheckPromise) {
            return;
        }
        automaticQuickCheckTimer = window.setTimeout(
            () => {
                automaticQuickCheckTimer = null;
                runPendingAutomaticQuickCheck();
            },
            0
        );
    }
    // ##### AKTUELLEN KANAL AUS DER URL ERMITTELN ###############################
    function getActiveChannel() {
        const pathParts = window.location.pathname .split('/') .map((part) => part.trim()) .filter(Boolean);
        if (pathParts.length === 0) {
            return '';
        }
        const firstPart = pathParts[0].toLowerCase();
        // Nur echte Kanal- beziehungsweise Moderator-URLs akzeptieren.
        if (firstPart === 'moderator') {
            return (pathParts[1] || '').toLowerCase();
        }
        if (firstPart === 'home') {
            return '';
        }
        // Bekannte Twitch-Systemseiten sind keine Kanäle.
        const nonChannelRoutes = new Set([
            'about', 'clip', 'directory', 'downloads', 'friends', 'following', 'inventory', 'jobs', 'login', 'logout',
            'notifications', 'p', 'search', 'settings', 'subscriptions', 'turbo', 'user', 'users', 'videos', 'wallet', 'whispers'
        ]);
        if (nonChannelRoutes.has(firstPart)) {
            return '';
        }
        // Bei einer normalen Twitch-Kanal-URL ist der erste Pfadteil der Kanal.
        return firstPart;
    }
    // Ermittelt den Kanal aus einem Twitch-Moderatorenlink.
    function getChannelFromModeratorUrl() {
        const match = window.location.pathname.match( /^\/moderator\/([^/]+)/i );
        if (!match) {
            return null;
        }
        try {
            return decodeURIComponent(match[1]).toLowerCase();
        } catch (error) {
            console.error(LOGPREFIX, 'Kanalname aus der Moderator-URL konnte nicht dekodiert werden:', error);
            return null;
        }
    }
    // Ermittelt den Kanal aus dem von Twitch bereitgestellten Mod-View-Link.
    function getChannelFromModViewLink() {
        const modButton = getModViewButton();
        if (!modButton) {
            return null;
        }
        const possibleHref = modButton.href || modButton.getAttribute('href') || modButton.getAttribute('data-href');
        if (!possibleHref) {
            return null;
        }
        try {
            const url = new URL( possibleHref, window.location.origin );
            const match = url.pathname.match( /^\/moderator\/([^/]+)/i );
            return match
                ? decodeURIComponent(match[1]).toLowerCase()
                : null;
        } catch (error) {
            console.error(LOGPREFIX, 'Kanalname aus dem Mod-Link konnte nicht gelesen werden:', error);
            return null;
        }
    }
    // Erkennt den aktuell moderierten Kanal anhand der vorhandenen Twitch-Elemente.
    function getModeratedChannel() {
        const activeChannelOnPage = getActiveChannel();
        const moderatorChannel = getChannelFromModeratorUrl();
        const chatButton = document.querySelector( '[data-a-target="chat-send-button"]' );
        // Der Moderator-View ist die zuverlässigste Erkennung.
        if (moderatorChannel && chatButton) {
            return moderatorChannel;
        }
        // Auf normalen Kanal-Seiten darf nur dann moderiert werden, wenn Twitch ausdrücklich einen passenden Mod-View-Link anbietet.
        const modViewChannel = getChannelFromModViewLink();
        if (activeChannelOnPage && modViewChannel && modViewChannel === activeChannelOnPage && chatButton) {
            return activeChannelOnPage;
        }
        return '';
    }
    function isCurrentChannelModerated() {
        const moderatedChannel = getModeratedChannel();
        return Boolean(moderatedChannel && moderatedChannel === activeChannel);
    }
    // Ermittelt den Kanalnamen für die Anzeige mit ursprünglicher Groß-/Kleinschreibung.
    function getDisplayChannelName(channel = activeChannel) {
        const normalizedChannel = normalizeUser(channel);
        if (!normalizedChannel) {
            return '';
        }
        // Diese Elemente enthalten normalerweise die sichtbare Schreibweise aus dem Twitch-Header.
        const preferredSelectors = [
            '[data-a-target="channel-header-title"]',
            '[data-a-target="channel-name"]',
            '[data-a-target="streamer-card-title"]',
            'h1',
            'h2'
        ];
        for (const selector of preferredSelectors) {
            const elements = document.querySelectorAll( selector );
            for (const element of elements) {
                const text = element.textContent.trim();
                if (text && normalizeUser(text) === normalizedChannel) {
                    return text;
                }
            }
        }
        // Fallback: passende Links und sonstige Twitch-Elemente. Eine Schreibweise mit Großbuchstaben wird dabei bevorzugt.
        const fallbackSelectors = [ 'a[href]', '[data-a-target]' ];
        let lowercaseFallback = '';
        for (const selector of fallbackSelectors) {
            const elements = document.querySelectorAll( selector );
            for (const element of elements) {
                const text = element.textContent.trim();
                if (!text || normalizeUser(text) !== normalizedChannel) {
                    continue;
                }
                if (text !== normalizeUser(text) ) {
                    return text;
                }
                if (!lowercaseFallback) {
                    lowercaseFallback = text;
                }
            }
        }
        // Nur wenn Twitch keine sichtbare Mischschreibweise liefert, wird die Kleinschreibweise verwendet.
        return lowercaseFallback || normalizedChannel;
    }
    const detectedChannel = getModeratedChannel();
    if (activeBulkAction && detectedChannel !== activeBulkAction.channel) {
        cancelActiveBulkAction('Kanalwechsel');
    }
    activeChannel = detectedChannel;
    activeChannelDisplay = getDisplayChannelName();
        console.log(LOGPREFIX, 'Aktiv moderierbarer Kanal:', activeChannel || '(kein moderierbarer Kanal)');
    // ##### LOCALSTORAGE-SCHLÜSSEL FÜR BANN- UND UNBANLISTEN ####################
    let QMD_bannedUsersStore = [];
    let QMD_unbannedUsersStore = [];
    let QMD_bannedUsersSet = new Set();
    let QMD_unbannedUsersSet = new Set();
    // Informationen zur aktuell geladenen externen Liste.
    let activeListInfo = null;
    // Laufzeitmessung für Bann- und Unban-Aktionen.
    // Die Schätzung verwendet mehrere Werte und wird geglättet, damit einzelne Ausreißer nicht sofort sichtbar durchschlagen.
    const ACTION_DURATION_SAMPLE_SIZE = 40;
    const ACTION_DURATION_FALLBACK = 900;
    const ACTION_DURATION_EWMA_ALPHA = 0.05;
    const ACTION_DURATION_MIN = 100;
    const ACTION_DURATION_MAX = 30000;
    const ACTION_DURATION_WARMUP_SAMPLES = 3;
    const ETA_REFRESH_INTERVAL = 5000;
    const ETA_SMOOTHING_ALPHA = 0.15;
    let actionDurationSamples = [];
    let smoothedActionDuration = null;
    // Lädt Bann- und Unbannlisten nur für einen moderierbaren Kanal.
    if (activeChannel) {
        QMD_bannedUsersStore = normalizeUserList( readStorageValue(`${activeChannel}_banlist`, []) );
        QMD_bannedUsersSet = new Set(QMD_bannedUsersStore);
        QMD_unbannedUsersStore = normalizeUserList( readStorageValue(`${activeChannel}_unbanlist`, []) );
        QMD_unbannedUsersSet = new Set(QMD_unbannedUsersStore);
        // Bereits vorhandene beziehungsweise benötigte Schlüssel normalisieren.
        writeStorageValue(`${activeChannel}_banlist`, QMD_bannedUsersStore);
        writeStorageValue(`${activeChannel}_unbanlist`, QMD_unbannedUsersStore);
    }
    // Gespeicherte Mod-Kanäle laden.
    let QMD_modChannelStore = readStorageList('myModChannels');
    // ##### HTML-HILFSFUNKTIONEN FÜR DIE LISTENBUTTONS ##########################
    // Erzeugt einen einzelnen Listenbutton aus der zentralen Konfiguration.
    function createListButtonHtml(listConfig, width = '32%') {
        const disabledAttributes = listConfig.placeholder ? 'disabled aria-disabled="true"' : '';
        const title = listConfig.placeholder ? `${listConfig.altText} – noch nicht verfügbar` : listConfig.altText;
        return `
            <button id="${listConfig.id}" class="${listConfig.className}" type="button"
            style="width: ${width};" title="${title}" aria-label="${title}" data-list-number="${listConfig.number}" ${disabledAttributes}>${listConfig.text}</button>
        `;
    }
    // Erzeugt alle Listenbuttons mit der vorgegebenen Anzahl pro Zeile.
    function createAllListButtonsHtml() {
        const rows = [];
        const buttonWidth = `${(100 / LIST_BUTTONS_PER_ROW) - 1}%`;
        for (
            let index = 0;
            index < LIST_BUTTONS.length;
            index += LIST_BUTTONS_PER_ROW
        ) {
            const rowButtons = [];
            for (
                let offset = 0;
                offset < LIST_BUTTONS_PER_ROW;
                offset++
            ) {
                const button = LIST_BUTTONS[index + offset];
                if (button) {
                    rowButtons.push( createListButtonHtml(button, buttonWidth) );
                }
            }
            rows.push(`
                <div class="list-button-row">
                    ${rowButtons.join('')}
                </div>
            `);
        }
        return rows.join('');
    }
    const listButtonsHtml = createAllListButtonsHtml();
    // ##### HTML-STRUKTUR UND STYLES DES MOD-TOOLS ##############################
    const html = /* html */ `
    <div id="magicMorningStar" class="magicMorningStar">
        <style>
            /* ########## Grundlayout und Typografie ########## */
            .magicMorningStar {z-index: 99999999; position: absolute; top: 110px; left: 350px; width: 900px; min-width: 820px; max-width: calc(100vw - 24px); box-sizing: border-box; padding: 8px;
                background-color: var(--color-background-base); color: var(--color-text-base); border: var(--border-width-default) solid var(--color-border-base); box-shadow: var(--shadow-elevation-2); cursor: move;}
            .magicMorningStar .handle {cursor: move; user-select: none;}
            .magicMorningStar .svg {color: ${themeTextColor};}
            .magicMorningStar h6 {color: var(--color-hinted-grey-7);}
            .magicMorningStar h6 button {height: auto; background: none;}

            /* ########## Kopfbereich, Titel und Trenner ########## */
            .magicMorningStar .header {position: relative; display: flex; align-items: center;}
            .magicMorningStar .header-divider {width: 92%; height: 1px; margin: 4px auto 2px; background: linear-gradient(90deg, transparent, ${themeTextColor}, transparent); opacity: 0.75;}
            .magicMorningStar .footer-divider {margin: 8px auto 2px;}
            .magicMorningStar .logo {position: absolute; left: 50%; transform: translateX(-50%); max-width: calc(100% - 300px); min-height: 30px; margin: 0; overflow: hidden;
                text-overflow: ellipsis; white-space: nowrap; line-height: 30px; font-weight: var(--font-weight-semibold); --color: var(--color-text-link);}

            /* ########## Gemeinsames Erscheinungsbild der runden Icon-Buttons ########## */
            .magicMorningStar .action-bar .icon-button,
            .magicMorningStar .quickCheckAutoToggle,
            .magicMorningStar .checkpointAutoToggle {display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; width: 64px; min-width: 64px; height: 64px; min-height: 64px;
                margin: 1px; padding: 2px; overflow: hidden; border: 1px solid transparent; border-radius: 50%; background: transparent; color: inherit;
                appearance: none; transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;}
            .magicMorningStar .action-bar .icon-button img,
            .magicMorningStar .quickCheckAutoToggle img,
            .magicMorningStar .checkpointAutoToggle img {display: block; width: 58px; height: 58px; object-fit: contain; transition: transform 180ms ease, filter 180ms ease;}
            .magicMorningStar .action-bar .icon-button:not(:disabled):hover,
            .magicMorningStar .quickCheckAutoToggle:not(:disabled):hover,
            .magicMorningStar .checkpointAutoToggle:not(:disabled):hover {border-color: rgba(145, 70, 255, 0.65); background: rgba(145, 70, 255, 0.18);
                box-shadow: 0 0 10px rgba(145, 70, 255, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.3); backdrop-filter: blur(6px);
                -webkit-backdrop-filter: blur(6px); transform: translateY(-1px) scale(1.08); cursor: pointer;}
            .magicMorningStar .action-bar .icon-button:not(:disabled):hover img,
            .magicMorningStar .quickCheckAutoToggle:not(:disabled):hover img,
            .magicMorningStar .checkpointAutoToggle:not(:disabled):hover img {transform: scale(1.08); filter: brightness(1.08) saturate(1.08);}
            .magicMorningStar .action-bar .icon-button:not(:disabled):active,
            .magicMorningStar .quickCheckAutoToggle:not(:disabled):active,
            .magicMorningStar .checkpointAutoToggle:not(:disabled):active {transform: translateY(0) scale(0.98);}
            .magicMorningStar .action-bar .icon-button:focus-visible,
            .magicMorningStar .quickCheckAutoToggle:focus-visible,
            .magicMorningStar .checkpointAutoToggle:focus-visible {outline: 2px solid rgba(145, 70, 255, 0.9); outline-offset: 3px;}

            /* ########## Mod-Menü-, Automatik- und Minimieren-Buttons im Header ########## */
            .magicMorningStar .header .modMenuToggle,
            .magicMorningStar .header .quickCheckAutoToggle,
            .magicMorningStar .header .checkpointAutoToggle {display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
                width: 38px; min-width: 38px; height: 38px; min-height: 38px; margin: 1px; padding: 2px; overflow: hidden; border: 1px solid transparent; border-radius: 50%; background: transparent;
                color: inherit; appearance: none; transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;}
            .magicMorningStar .header .modMenuToggle img,
            .magicMorningStar .header .quickCheckAutoToggle img,
            .magicMorningStar .header .checkpointAutoToggle img {display: block; width: 36px; height: 36px; object-fit: contain; transition: transform 180ms ease, filter 180ms ease;}
            .magicMorningStar .header .closeBtn {display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
                width: 32px; min-width: 32px; height: 32px; min-height: 32px; margin: 1px; padding: 2px; overflow: hidden; border: 1px solid transparent; border-radius: 50%;
                background: transparent; color: inherit; appearance: none; transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;}
            .magicMorningStar .header .closeBtn img {display: block; width: 26px; height: 26px; object-fit: contain; transition: transform 180ms ease, filter 180ms ease;}
            .magicMorningStar .header .modMenuToggle:not(:disabled):hover,
            .magicMorningStar .header .quickCheckAutoToggle:not(:disabled):hover,
            .magicMorningStar .header .checkpointAutoToggle:not(:disabled):hover,
            .magicMorningStar .header .closeBtn:not(:disabled):hover {border-color: rgba(145, 70, 255, 0.65); background: rgba(145, 70, 255, 0.18);
                box-shadow: 0 0 10px rgba(145, 70, 255, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.3); backdrop-filter: blur(6px);
            -webkit-backdrop-filter: blur(6px); transform: translateY(-1px) scale(1.08); cursor: pointer;}
            .magicMorningStar .header .modMenuToggle:not(:disabled):hover img,
            .magicMorningStar .header .quickCheckAutoToggle:not(:disabled):hover img,
            .magicMorningStar .header .checkpointAutoToggle:not(:disabled):hover img,
            .magicMorningStar .header .closeBtn:not(:disabled):hover img {transform: scale(1.08); filter: brightness(1.08) saturate(1.08);}
            .magicMorningStar .header .modMenuToggle:not(:disabled):active,
            .magicMorningStar .header .quickCheckAutoToggle:not(:disabled):active,
            .magicMorningStar .header .checkpointAutoToggle:not(:disabled):active,
            .magicMorningStar .header .closeBtn:not(:disabled):active {transform: translateY(0) scale(0.98);}
            .magicMorningStar .header .modMenuToggle:focus-visible,
            .magicMorningStar .header .quickCheckAutoToggle:focus-visible,
            .magicMorningStar .header .checkpointAutoToggle:focus-visible,
            .magicMorningStar .header .closeBtn:focus-visible {outline: 2px solid rgba(145, 70, 255, 0.9); outline-offset: 3px;}

            /* ########## Header-Buttons ohne farbige Hover-Fläche ########## */
            .magicMorningStar .header .modMenuToggle:not(:disabled):hover,
            .magicMorningStar .header .quickCheckAutoToggle:not(:disabled):hover,
            .magicMorningStar .header .checkpointAutoToggle:not(:disabled):hover,
            .magicMorningStar .header .closeBtn:not(:disabled):hover {border-color: transparent; background: transparent; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none;}

            /* ########## Infoleiste mit Kanal, Moderator und geladener Liste ########## */
            .magicMorningStar .info-bar {display: flex; flex-direction: column; align-items: center; width: 100%; margin: 4px 0 8px; padding: 4px 8px 6px; box-sizing: border-box; text-align: center;}
            .magicMorningStar .channel-name {color: ${themeTextColor}; font-size: 20px; font-weight: var(--font-weight-semibold); line-height: 1.3; letter-spacing: 0.2px;}
            .magicMorningStar .moderator-name {color: ${themeTextColor}; font-size: 14px; font-weight: var(--font-weight-normal); line-height: 1.2; opacity: 0.85;}
            .magicMorningStar #loadedList {color: var(--color-text-base); font-size: 9pt; line-height: 1.4;}

            /* ########## Benutzerliste und Startbanner ########## */
            .magicMorningStar .list {min-height: 8em; max-height: 350px; padding: 8px; margin: 4px 0; overflow-y: auto; background-color: var(--color-background-body); color: var(--color-text-base);
                border: var(--border-width-default) solid var(--color-border-base); border-radius: var(--border-radius-medium); box-sizing: border-box;}
            .magicMorningStar .list span {display: inline-block; font-weight: var(--font-weight-semibold); color: var(--color-text-base);}
            .magicMorningStar .empty {padding: 2em; color: var(--color-text-base); text-align: center; opacity: 0.85;}
            .magicMorningStar .list:has(#empty) {box-sizing: border-box; height: 350px; min-height: 350px; max-height: 350px; padding: 0; overflow: hidden;}
            .magicMorningStar .list:has(#empty) > ul {box-sizing: border-box; width: 100%; height: 100%; margin: 0; padding: 0;list-style: none;}
            .magicMorningStar .list #empty {display: flex; align-items: stretch; justify-content: center; box-sizing: border-box; width: 100%; height: 100%; min-height: 0; padding: 0; overflow: hidden;}
            .magicMorningStar .list #empty img.toggleImport {display: block; width: auto; height: 100%; min-height: 0; max-width: 100%; max-height: none; object-fit: contain;}

            /* ########## Aktionsbuttons neben den Listeneinträgen ########## */
            .magicMorningStar .list li:not(.list-limit-info) {display: flex; align-items: center; gap: 1px;}
            .magicMorningStar .list button.list-action-button {display: inline-flex; flex: 0 0 30px; align-items: center; justify-content: center; box-sizing: border-box;
                width: 30px; min-width: 30px; height: 30px; min-height: 30px; margin: 0; padding: 3px; background: transparent; border-color: transparent; vertical-align: middle;}
            .magicMorningStar .list button.list-action-button img {display: block; width: 28px; height: 28px; object-fit: contain;}
            .magicMorningStar .list li:not(.list-limit-info) > span {margin-left: 4px;}
            .magicMorningStar .list li > span > a {font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; font-variant-ligatures: none;}

            /* ########## Listenstatus und Status-Buttons ########## */
            .magicMorningStar .list-status {display: none; width: 100%; margin-top: 2px; margin-bottom: 6px; padding: 0 8px; box-sizing: border-box;
                font-size: 9pt; line-height: 1.45; text-align: center; white-space: pre-line;}
            .magicMorningStar .list-status.incomplete {color: #ff9a9a;}
            .magicMorningStar .list-status.partial,
            .magicMorningStar .list-status.running {color: #f4d35e;}
            .magicMorningStar .list-status.complete {color: #9be7a1;}
            .magicMorningStar .list-status.cancelled {color: #ffa500;}
            .magicMorningStar .list-status-complete-message {font-size: 26px; font-weight: bold;}
            .magicMorningStar .list-limit-info {padding: 12px; color: var(--color-hinted-grey-7); text-align: center; font-size: 0.9em; line-height: 1.4;}
            .magicMorningStar .list-button-row {display: flex; justify-content: center; align-items: center;}
            .magicMorningStar .list-button-row button {box-sizing: border-box; overflow: visible; text-overflow: clip; white-space: pre-line;
                min-height: 40px; height: auto; padding: 4px 4px; font-size: 12px; line-height: 1.2; text-align: center;}
            .magicMorningStar .list-button-row button.qmd-list-status {border: 2px solid rgba(255, 255, 255, 0.55); transition: background-color 160ms ease, border-color 160ms ease, filter 160ms ease;}
            .magicMorningStar .list-button-row button.qmd-status-unknown {background: #6c757d !important; color: #ffffff !important;}
            .magicMorningStar .list-button-row button.qmd-status-empty {background: #2878b5 !important; color: #ffffff !important;}
            .magicMorningStar .list-button-row button.qmd-status-open {background: #c0392b !important; color: #ffffff !important;}
            .magicMorningStar .list-button-row button.qmd-status-partial {background: #d99000 !important; color: #ffffff !important;}
            .magicMorningStar .list-button-row button.qmd-status-complete {background: #218838 !important; color: #ffffff !important;}
            .magicMorningStar .list-button-row button.qmd-status-error {background: #5b3f8c !important; color: #ffffff !important;}

            /* ########## Grundstil für Buttons und Aktionszustände ########## */
            .magicMorningStar button {min-width: 30px; height: var(--button-size-default); margin: 1px; padding: 0 0.5em; border-radius: var(--border-radius-medium);
                background-color: var(--color-background-button-secondary-default);
                color: var(--color-text-button-secondary); font-size: var(--button-text-default); font-weight: var(--font-weight-semibold); text-align: center;}
            .magicMorningStar button:disabled {opacity: 0.45; cursor: not-allowed; filter: grayscale(70%);}
            .magicMorningStar button.ban,
            .magicMorningStar button.banAll {background: #f44336; color: var(--color-text-button-primary);}
            .magicMorningStar button.ban {min-width: 60px;}
            .magicMorningStar button.banAll {min-width: 40px;}
            .magicMorningStar button.unban,
            .magicMorningStar button.unbanAll {background: #34ae0c; color: var(--color-text-button-primary);}
            .magicMorningStar button.unban {min-width: 60px;}
            .magicMorningStar button.unbanAll {min-width: 40px;}

            /* ########## Aktionszeile und ihre drei Gruppen ########## */
            .magicMorningStar .action-bar {display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; width: 100%; padding: 10px 0; margin: 5px 0; gap: 8px;}
            .magicMorningStar .action-group {display: flex; align-items: center; min-width: 0; gap: 4px;}
            .magicMorningStar .action-group-left {justify-content: flex-start;}
            .magicMorningStar .action-group-center {justify-content: center;}
            .magicMorningStar .action-group-right {justify-content: flex-end;}
            .magicMorningStar .action-bar button {flex: 0 0 auto; min-height: 32px; white-space: nowrap;}
            .magicMorningStar .action-bar button:not(:disabled):hover {cursor: pointer;}
            .magicMorningStar .action-bar button:not(:disabled):active {filter: brightness(0.95); transform: translateY(0);}
            .magicMorningStar .action-bar .back {min-width: 78px; background: transparent; color: #ffffff;}
            .magicMorningStar .action-bar .cancelAction {min-width: 64px; background: transparent; color: #ffffff;}
            .magicMorningStar .action-bar .cancelAction[hidden] {display: none;}
            .magicMorningStar .action-bar .unbanAll {min-width: 48px; background: transparent; color: #ffffff;}
            .magicMorningStar .action-bar .banAll {min-width: 48px; background: transparent; color: #ffffff;}

            /* ########## Hover-Hervorhebung der Sammelaktionen ########## */
            .magicMorningStar .action-bar .banAll:not(:disabled):hover {border: 3px solid rgba(244, 67, 54, 0.95); background: rgba(244, 67, 54, 0.16);
                box-shadow: 0 0 12px rgba(244, 67, 54, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.3);}
            .magicMorningStar .action-bar .unbanAll:not(:disabled):hover {border: 3px solid rgba(52, 174, 12, 0.95); background: rgba(52, 174, 12, 0.16);
                box-shadow: 0 0 12px rgba(52, 174, 12, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.3);}
            .magicMorningStar .action-bar .cancelAction:not(:disabled):hover {border: 3px solid rgba(244, 211, 94, 0.95); background: rgba(244, 211, 94, 0.16);
                box-shadow: 0 0 12px rgba(244, 211, 94, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.3);}

            /* ########## Externe Werkzeuge: runde Bildbuttons ########## */
            .magicMorningStar .action-bar .commanderRoot,
            .magicMorningStar .action-bar .chatstats,
            .magicMorningStar .action-bar .nightBot,
            .magicMorningStar .action-bar .fossabot,
            .magicMorningStar .action-bar .mooBot,
            .magicMorningStar .action-bar .streamelements,
            .magicMorningStar .action-bar .streamlabs {position: relative; display: inline-flex; align-items: center; justify-content: center; width: 50px; min-width: 50px; height: 50px; min-height: 50px;
                padding: 3px; border: 1px solid transparent; border-radius: 50%; background: transparent; color: inherit; box-sizing: border-box;
                overflow: hidden; appearance: none; transition: background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;}
            .magicMorningStar .action-bar .commanderRoot img,
            .magicMorningStar .action-bar .chatstats img,
            .magicMorningStar .action-bar .nightBot img,
            .magicMorningStar .action-bar .fossabot img,
            .magicMorningStar .action-bar .mooBot img,
            .magicMorningStar .action-bar .streamelements img,
            .magicMorningStar .action-bar .streamlabs img {display: block; width: 42px; height: 42px; border-radius: 50%; object-fit: cover; transition: transform 180ms ease, filter 180ms ease;}
            .magicMorningStar .action-bar .commanderRoot:not(:disabled):hover,
            .magicMorningStar .action-bar .chatstats:not(:disabled):hover,
            .magicMorningStar .action-bar .nightBot:not(:disabled):hover,
            .magicMorningStar .action-bar .fossabot:not(:disabled):hover,
            .magicMorningStar .action-bar .mooBot:not(:disabled):hover,
            .magicMorningStar .action-bar .streamelements:not(:disabled):hover,
            .magicMorningStar .action-bar .streamlabs:not(:disabled):hover {background: rgba(145, 70, 255, 0.18); border-color: rgba(145, 70, 255, 0.65);
                box-shadow: 0 0 10px rgba(145, 70, 255, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.3); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); transform: translateY(-1px) scale(1.03);}
            .magicMorningStar .action-bar .commanderRoot:not(:disabled):hover img,
            .magicMorningStar .action-bar .chatstats:not(:disabled):hover img,
            .magicMorningStar .action-bar .nightBot:not(:disabled):hover img,
            .magicMorningStar .action-bar .fossabot:not(:disabled):hover img,
            .magicMorningStar .action-bar .mooBot:not(:disabled):hover img,
            .magicMorningStar .action-bar .streamelements:not(:disabled):hover img,
            .magicMorningStar .action-bar .streamlabs:not(:disabled):hover img {transform: scale(1.04); filter: brightness(1.08) saturate(1.08);}
            .magicMorningStar .action-bar .commanderRoot:not(:disabled):active,
            .magicMorningStar .action-bar .chatstats:not(:disabled):active,
            .magicMorningStar .action-bar .nightBot:not(:disabled):active,
            .magicMorningStar .action-bar .fossabot:not(:disabled):active,
            .magicMorningStar .action-bar .mooBot:not(:disabled):active,
            .magicMorningStar .action-bar .streamelements:not(:disabled):active,
            .magicMorningStar .action-bar .streamlabs:not(:disabled):active {transform: translateY(0) scale(0.98);}
            .magicMorningStar .action-bar .commanderRoot:focus-visible,
            .magicMorningStar .action-bar .chatstats:focus-visible,
            .magicMorningStar .action-bar .nightBot:focus-visible,
            .magicMorningStar .action-bar .fossabot:focus-visible,
            .magicMorningStar .action-bar .mooBot:focus-visible,
            .magicMorningStar .action-bar .streamelements:focus-visible,
            .magicMorningStar .action-bar .streamlabs:focus-visible {outline: 2px solid rgba(145, 70, 255, 0.9); outline-offset: 3px;}

            /* ########## Automatik-Buttons und ihre Zustandsfarben ########## */
            .magicMorningStar .quickCheckAutoToggle {width: 48px; min-width: 48px; height: 32px; min-height: 32px; margin-left: 4px; padding: 0;
                border: 1px solid transparent; background: transparent; color: var(--color-text-base); font-size: 11px; line-height: 1;}
            .magicMorningStar .quickCheckAutoToggle.is-auto,
            .magicMorningStar .checkpointAutoToggle.is-auto {color: #34ae0c;}
            .magicMorningStar .quickCheckAutoToggle.is-off,
            .magicMorningStar .checkpointAutoToggle.is-off {color: #c0392b;}
            .magicMorningStar .quickCheckAutoToggle.is-running {color: #f4d35e;}
            .magicMorningStar .quickCheckAutoToggle:not(:disabled):hover,
            .magicMorningStar .checkpointAutoToggle:not(:disabled):hover {border-color: ${themeTextColor}; cursor: pointer;}
            .magicMorningStar .checkpointAutoToggle {width: 48px; min-width: 48px; height: 32px; min-height: 32px; margin-left: 4px; padding: 0;
                border: 1px solid transparent; background: transparent; color: var(--color-text-base); font-size: 11px; line-height: 1;}

            /* ########## Importbereich, Textfeld und Datenverwaltung ########## */
            .magicMorningStar .import {min-height: 20px; padding: 3px; background: var(--color-background-body); border: var(--border-width-default) solid var(--color-border-base);}
            .magicMorningStar textarea {width: 100%; min-height: 8em; padding: 0.5em; background: var(--color-background-base); color: var(--color-text-base); font-size: 10pt;}
            .magicMorningStar .action-bar .storageAction {min-width: 52px; min-height: 32px; padding: 0 6px; background: transparent; color: #ffffff; font-size: 11px;}
            .magicMorningStar .action-bar .storageAction:not(:disabled):hover {cursor: pointer; filter: brightness(1.12);}
            .magicMorningStar .action-bar .storageAction[hidden] {display: none;}
            .magicMorningStar .action-bar .back.icon-button:not(:disabled):hover,
            .magicMorningStar .action-bar .exportDataBtn.icon-button:not(:disabled):hover,
            .magicMorningStar .action-bar .importDataBtn.icon-button:not(:disabled):hover { border-color: transparent; background: transparent; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none;}

            /* ########## Fußzeile ########## */
            .magicMorningStar .footer {display: block; width: 100%; margin-top: 6px; padding-top: 4px; font-size: 7pt; line-height: 1.4; text-align: center;}
        </style>

        <!-- ########## Kopfbereich mit Schaltern, Titel und Minimieren-Button ########## -->
        <div class="header">
            <span class="handle"></span>
            <button class="modMenuToggle" type="button" title="Mod-Menü ein- oder ausblenden" aria-label="Mod-Menü ein- oder ausblenden" style="display: inline-flex;">
                <img class="modMenuToggleImage" src="${isModMenuVisible ? modMenuOnImage : modMenuOffImage}" title="Mod-Menü ein- oder ausblenden" alt="Mod-Menü" width="32" height="32">
            </button>
            <button class="quickCheckAutoToggle" type="button" title="Automatische Quick Checks ein- oder ausschalten" aria-label="Automatische Quick Checks ein- oder ausschalten" style="display: inline-flex;">
                <img class="quickCheckAutoToggleImage" src="${buttonQuickCheckAutoImage}" alt="" aria-hidden="true">
            </button>
            <button class="checkpointAutoToggle" type="button" title="Automatische Checkpoints ein- oder ausschalten" aria-label="Automatische Checkpoints ein- oder ausschalten" hidden>
                <img class="checkpointAutoToggleImage" src="${buttonCheckpointAutoImage}" alt="" aria-hidden="true">
            </button>
            <span style="flex-grow: 1;"></span>
            <h5 id="header" class="logo">
                <a href="https://github.com/QueerModsDACH/MagicCleaningTool" target="_blank" rel="noopener noreferrer" style="color: ${themeTextColor};" title="Zum QueerModsDACH Repository">
                    Magic Cleaning Tool&nbsp;&nbsp;
                    <img src="${activateImage}" alt="Repository öffnen" width="18" height="18" style="vertical-align: middle;">
                    &nbsp;&nbsp;for a little better World
                </a>
            </h5>
            <span style="flex-grow: 1;"></span>
            <button class="closeBtn" type="button" title="Tool minimieren" aria-label="Tool minimieren">
                <img src="${minimierenImage}" alt="Tool minimieren" width="18" height="18">
            </button>
        </div>
        <div class="header-divider"></div>

        <!-- ########## Informationen zu Kanal, Moderator und geladener Liste ########## -->
        <div class="info-bar" aria-live="polite">
            <div id="channelName" class="channel-name"></div>
            <div id="moderatorName" class="moderator-name"></div>
            <a id="loadedList" href="#" target="_blank" rel="noopener noreferrer" style="display: none;" title="Geladene Liste anzeigen"></a>
        </div>

        <!-- ########## Importfeld, Listenbuttons und optionaler Bann-Grund ########## -->
        <div id="import" class="import" style="display: none;">
            <input id="importDataFile" type="file" accept="application/json,.json" style="display: none;">
            <textarea id="textfield" placeholder="für separaten bann, hier ein Benutzername pro Zeile einfügen"></textarea>
            <div style="text-align: right;">
                <button class="importBtn" type="button" title="Benutzer zur Liste hinzufügen" style="width: 32%; font-size: 12px; margin-right: 16px; margin-bottom: 16px;">
                    &#8627; Benutzername(n) Hinzufügen
                </button>
            </div>

            <!-- ########## Zentral erzeugte Listenbuttons 01 bis 16 ########## -->
            ${listButtonsHtml}
            <div style="display: flex; align-items: center; gap: 8px; margin-left: 16px; margin-top: 16px; text-align: left; font-size: 12px;">
                <label for="banReason">Banngrund:</label>
                <input type="text" id="banReason" style="width: 66%;" placeholder=" Hier OPTIONAL einen eigenen Bann-Grund angeben">
            </div>
        </div>

        <!-- ########## Hauptbereich mit Benutzerliste ########## -->
        <div class="body">
            <div class="list"></div>
        </div>

        <!-- ########## Aktionszeile: Navigation, externe Werkzeuge und Listenaktionen ########## -->
        <div id="buttons" class="action-bar">
            <!-- Linke Gruppe: Navigation -->
            <div class="action-group action-group-left">
                <button class="back icon-button" type="button" title="Zurück" aria-label="Zurück">
                    <img src="${buttonBackImage}" alt="" aria-hidden="true">
                </button>
            </div>

            <!-- ########## Mittlere Gruppe: externe Werkzeuge ########## -->
            <div class="action-group action-group-center">
                <button class="commanderRoot" type="button" title="Öffnet CommanderRoot" aria-label="CommanderRoot öffnen">
                    <img src="${buttonCommanderRootImage}" alt="" width="42" height="42" aria-hidden="true">
                </button>
                <button class="chatstats" type="button" title="Öffnet SullyGnome-Kanalstatistiken" aria-label="SullyGnome-Kanalstatistiken öffnen">
                    <img src="${buttonSullyGnomeImage}" alt="" width="42" height="42" aria-hidden="true">
                </button>
                <button class="nightBot" type="button" title="Öffnet NightBot" aria-label="NightBot öffnen">
                    <img src="${buttonNightBotImage}" alt="" width="42" height="42" aria-hidden="true">
                </button>
                <button class="fossabot" type="button" title="Öffnet FOSSABOT" aria-label="FOSSABOT öffnen">
                    <img src="${buttonFossabotImage}" alt="" width="42" height="42" aria-hidden="true">
                </button>
                <button class="mooBot" type="button" title="Öffnet MooBot" aria-label="MooBot öffnen">
                    <img src="${buttonMooBotImage}" alt="" width="42" height="42" aria-hidden="true">
                </button>
                <button class="streamelements" type="button" title="Öffnet StreamElements" aria-label="StreamElements öffnen">
                    <img src="${buttonStreamElementsImage}" alt="" width="42" height="42" aria-hidden="true">
                </button>
                <button class="streamlabs" type="button" title="Öffnet Streamlabs" aria-label="Streamlabs öffnen">
                    <img src="${buttonStreamlabsImage}" alt="" width="42" height="42" aria-hidden="true">
                </button>
            </div>

            <!-- ########## Rechte Gruppe: Listenaktionen und Datenverwaltung ########## -->
            <div class="action-group action-group-right">
                <button class="cancelAction icon-button" type="button" title="Keine weiteren Aktionen ausführen" aria-label="Laufende Sammelaktion abbrechen" hidden>
                    <img src="${buttonCancelImage}" alt="" aria-hidden="true">
                </button>
                <button class="exportDataBtn storageAction icon-button" type="button" title="Alle Tool-Daten als Datei exportieren" aria-label="Tool-Daten exportieren" hidden>
                    <img src="${buttonExportImage}" alt="" aria-hidden="true">
                </button>
                <button class="importDataBtn storageAction icon-button" type="button" title="Tool-Daten aus einer Exportdatei importieren" aria-label="Tool-Daten importieren" hidden>
                    <img src="${buttonImportImage}" alt="" aria-hidden="true">
                </button>
                <button class="unbanAll icon-button" type="button" title="Alle auf der Liste entbannen" aria-label="Alle auf der Liste entbannen">
                    <img src="${buttonUnbanAllImage}" alt="" aria-hidden="true">
                </button>
                <button class="banAll icon-button" type="button" title="Alle auf der Liste bannen" aria-label="Alle auf der Liste bannen">
                    <img src="${buttonBanAllImage}" alt="" aria-hidden="true">
                </button>
            </div>
        </div>

        <!-- ########## Status der aktuell geladenen Liste ########## -->
        <div id="listStatus" class="list-status" aria-live="polite"></div>
        <div class="header-divider footer-divider"></div>

        <!-- ########## Footer mit Versionsnummer und Update-Link ########## -->
        <div id="footer" class="footer">
            <a id="manupdate" href="https://github.com/QueerModsDACH/MagicCleaningTool/raw/main/MagicCleaningTool.user.js" title="Aktuelle Version installieren"> ${updateText} </a>
            &nbsp;-&nbsp;
            ${myVersion}
        </div>
    </div>
    `;
    // ##### JAVASCRIPT: MODAL UND TOOL-CONTAINER ERSTELLEN #######################
    const d = document.createElement('div');
    d.style.display = 'none';
    d.innerHTML = html;
    // Fügt das Tool auch dann ein, wenn document-idle bereits nach DOMContentLoaded ausgeführt wurde.
    function appendToolToDocument() {
        if (!document.body.contains(d)) {
            document.body.appendChild(d);
        }
    }
    if (document.body) {
        appendToolToDocument();
    } else {
        document.addEventListener('DOMContentLoaded', appendToolToDocument, { once: true } );
    }
    // Aktivierungsbutton für das Twitch-Menü.
    const activateBtn = document.createElement('button');
    activateBtn.innerHTML = `
        <img src="${activateImage}" alt="Aktivieren" width="25" height="25" >
    `;
    activateBtn.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        user-select: none;
        height: var(--button-size-default);
        width: var(--button-size-default);
        border-radius: var(--border-radius-medium);
        background-color: var(--color-background-button-text-default);
        color: var(--color-fill-button-icon);
    `;
    activateBtn.id = 'morningStar';
    activateBtn.title = 'Magic Cleaning Tool';
    let enabled = false;
    // ##### HILFSFUNKTION FÜR DRAGGABLE ##########################################
    // Macht das Tool verschiebbar und verhindert doppelte Event-Registrierungen.
    function makeToolDraggable() {
        const tool = d.querySelector('.magicMorningStar');
        if (!tool) {
            return;
        }
        if (tool.dataset.qmdDraggable === 'true') {
            return;
        }
        tool.dataset.qmdDraggable = 'true';
        tool.style.touchAction = 'none';
        let isDragging = false;
        let startPointerX = 0;
        let startPointerY = 0;
        let startLeft = 0;
        let startTop = 0;
        // Diese Elemente müssen weiterhin normal anklickbar bleiben.
        const isInteractiveElement = (target) => {
            return Boolean(target.closest('button, a, input, textarea, select, option, img, .import, .list'));
        };
        tool.addEventListener(
            'pointerdown',
            (event) => {
                if (event.button !== 0) {
                    return;
                }
                if (isInteractiveElement(event.target)) {
                    return;
                }
                const toolRect = tool.getBoundingClientRect();
                isDragging = true;
                startPointerX = event.clientX;
                startPointerY = event.clientY;
                startLeft = toolRect.left;
                startTop = toolRect.top;
                // Verhindert einen Sprung beim ersten Verschieben.
                tool.style.left = `${startLeft}px`;
                tool.style.top = `${startTop}px`;
                tool.style.right = 'auto';
                tool.style.bottom = 'auto';
                tool.setPointerCapture(event.pointerId);
                event.preventDefault();
            },
            false
        );
        tool.addEventListener(
            'pointermove',
            (event) => {
                if (!isDragging) {
                    return;
                }
                const newLeft = startLeft + (event.clientX - startPointerX);
                const newTop = startTop + (event.clientY - startPointerY);
                tool.style.left = `${newLeft}px`;
                tool.style.top = `${newTop}px`;
            },
            false
        );
        const stopDragging = (event) => {
            if (!isDragging) {
                return;
            }
            isDragging = false;
            if (
                event.pointerId !== undefined && tool.hasPointerCapture(event.pointerId)
            ) {
                tool.releasePointerCapture(event.pointerId);
            }
        };
        tool.addEventListener(
            'pointerup',
            stopDragging,
            false
        );
        tool.addEventListener(
            'pointercancel',
            stopDragging,
            false
        );
    }
    // ##### BENUTZERSTATUS UND LISTENAKTIONEN ####################################
    // Prüft, ob ein Benutzer bereits gebannt wurde.
    function userAlreadyBanned(user, buttonId, listSuffix, shouldRender = true) {
        const normalizedUser = normalizeUser(user);
        if (!isValidUsername(normalizedUser)) {
            return;
        }
        if (!QMD_bannedUsersSet.has(normalizedUser)) {
            addUsersToQueue([normalizedUser], listSuffix, false);
        } else {
            const button = d.querySelector(`#${buttonId}`);
            if (button) {
                button.textContent = 'already banned';
            }
            // Falls der Benutzer früher als entbannt gespeichert wurde, wird dieser veraltete Gegenstatus entfernt.
            if (QMD_unbannedUsersSet.delete(normalizedUser) ) {
                QMD_unbannedUsersStore = QMD_unbannedUsersStore.filter( (storedUser) => storedUser !== normalizedUser );
                writeStorageValue(`${activeChannel}_unbanlist`, QMD_unbannedUsersStore);
            }
            console.log(LOGPREFIX,`${normalizedUser} already banned in ${activeChannel}`);
        }
        if (shouldRender) {
            renderList();
        }
    }
    // Prüft, ob ein Benutzer bereits entbannt wurde.
    function userAlreadyUnBanned(user, buttonId, shouldRender = true) {
        const normalizedUser = normalizeUser(user);
        if (!isValidUsername(normalizedUser)) {
            return;
        }
        const listConfig = LIST_BUTTONS.find( (list) => list.id === buttonId );
        if (!QMD_unbannedUsersSet.has(normalizedUser)) {
            queueList.add(normalizedUser);
            if (listConfig && listConfig.saveSuffix) {
                if (!queueListSources.has(normalizedUser)) {
                    queueListSources.set(normalizedUser, new Set());
                }
                queueListSources
                    .get(normalizedUser)
                    .add(listConfig.saveSuffix);
            }
        } else {
            const button = d.querySelector(`#${buttonId}`);
            if (button) {
                button.textContent = 'already unbanned';
            }
            // Der Benutzer befindet sich bereits im Unban-Zustand. Deshalb gilt er für die aktuell geladene Liste als verarbeitet.
            if (
                activeListInfo &&
                activeListInfo.users &&
                activeListInfo.users.has(normalizedUser)
            ) {
                activeListInfo.completedUsers.add(normalizedUser);
                activeListInfo.skippedUsers.delete(normalizedUser);
                // Der bereits erledigte Benutzer muss zusätzlich dauerhaft als verarbeitet gespeichert werden.
                // Der Quick Check liest später genau diesen Speicherbereich erneut ein.
                if (
                    activeChannel &&
                    activeListInfo.action === QMD_ACTION_UNBAN &&
                    activeListInfo.listSuffix
                ) {
                    const processedStorageKey = getListProcessedStorageKey(
                        activeChannel,
                        {
                            action: activeListInfo.action,
                            saveSuffix: activeListInfo.listSuffix
                        }
                    );
                    const processedUsers = new Set(
                        normalizeUserList(
                            readStorageValue(processedStorageKey, [])
                        )
                    );
                    processedUsers.add(normalizedUser);
                    writeStorageValue(processedStorageKey, [...processedUsers] );
                }
            }
            console.log(LOGPREFIX,`${normalizedUser} already unbanned in ${activeChannel}`);
        }
        if (shouldRender) {
            renderList();
        }
    }
    // Ermittelt den aktuell bei Twitch eingeloggten Account.
    function getCurrentUserName() {
        const cookieNames = ['name', 'login'];
        for (const cookieName of cookieNames) {
            const cookiePrefix = `${cookieName}=`;
            const cookie = document.cookie .split('; ') .find( (entry) => entry.startsWith(cookiePrefix) );
            if (!cookie) {
                continue;
            }
            const cookieValue = cookie.slice( cookiePrefix.length );
            const userName = decodeURIComponent( cookieValue ).trim();
            if (userName) {
                return userName;
            }
        }
        return '';
    }
    function getModeratorDisplayName() {
        const loginName = getCurrentUserName();
        if (!loginName) {
            return '';
        }
        const currentChannelName = activeChannel || '';
        const currentChannelDisplayName = activeChannelDisplay || '';
        if (currentChannelName.toLowerCase() === loginName.toLowerCase() && currentChannelDisplayName) {
            return currentChannelDisplayName;
        }
        return loginName;
    }
    // Aktualisiert den Kanalnamen im Informationsbereich.
    function updateChannelInfo() {
        const channelElement = d.querySelector('#channelName');
        const moderatorElement = d.querySelector('#moderatorName');
        if (!channelElement) {
            return;
        }
        channelElement.textContent = activeChannelDisplay || activeChannel || 'Kein moderierbarer Kanal';
        if (moderatorElement) {
            const currentUserName = getModeratorDisplayName();
            if (currentUserName) {
                moderatorElement.textContent = `moderiert von ${currentUserName}`;
                delete moderatorElement.dataset .userNameRetries;
            } else {
                const retryCount = Number( moderatorElement.dataset .userNameRetries || 0 );
                if (retryCount < 20) {
                    moderatorElement.dataset .userNameRetries = String(retryCount + 1);
                    moderatorElement.textContent = 'Account wird ermittelt …';
                    window.setTimeout( updateChannelInfo, 1000 );
                } else {
                    moderatorElement.textContent = 'Account konnte nicht ermittelt werden';
                }
            }
        }
    }
    // ##### BENUTZEROBERFLÄCHE UND FENSTERSTEUERUNG #############################
    function show() {
        const moderatedChannel = getModeratedChannel();
        if (!moderatedChannel) {
            console.warn(LOGPREFIX, 'Tool konnte nicht geöffnet werden: Kein moderierbarer Kanal aktiv.');
            hide();
            return;
        }
        activeChannel = moderatedChannel;
        activeChannelDisplay = getDisplayChannelName();
        console.log(LOGPREFIX, `Tool für moderierten Kanal ${activeChannel} geöffnet.`);
        appendToolToDocument();
        d.style.display = '';
        enabled = true;
        updateChannelInfo();
        makeToolDraggable();
        renderList();
        requestAutomaticQuickCheck();
    }
    function hide() {
        console.log(LOGPREFIX, 'Hide');
        d.style.display = 'none';
        enabled = false;
    }
    function toggle() {
        if (d.style.display !== 'none') {
            hide();
        } else {
            show();
        }
        checkVersion();
    }
    function toggleImport() {
        const textField = d.querySelector('#textfield');
        const importDiv = d.querySelector('.import');
        const body = d.querySelector('.body');
        if (!textField || !importDiv || !body) {
            return;
        }
        textField.value = '';
        if (importDiv.style.display !== 'none') {
            importDiv.style.display = 'none';
            body.style.display = '';
        } else {
            importDiv.style.display = '';
            body.style.display = 'none';
            textField.focus();
        }
        renderList();
    }
    // Zeigt die Übersicht mit den verfügbaren Listenbuttons an.
    function showListSelectionView() {
        const importDiv = d.querySelector('.import');
        const body = d.querySelector('.body');
        if (!importDiv || !body) {
            return;
        }
        importDiv.style.display = '';
        body.style.display = 'none';
        renderList();
    }
    function toggleBack() {
        if (activeBulkAction) {
            return;
        }
        lastBulkActionResult = null;
        queueList.clear();
        queueListSources.clear();
        activeListAction = null;
        activeListInfo = null;
        resetActionDurationEstimate();
        updateListStatus();
        d.querySelector('#textfield').value = '';
        const body = d.querySelector('.body');
        const importDiv = d.querySelector('.import');
        insertText('');
        const banReasonInput = d.querySelector('#banReason');
        if (banReasonInput && banReasonInput.dataset.reasonSource === 'list') {
            banReasonInput.value = '';
            banReasonInput.dataset.reasonSource = 'empty';
        }
        if (importDiv.style.display !== 'none') {
            importDiv.style.display = 'none';
            body.style.display = '';
        } else {
            importDiv.style.display = '';
            body.style.display = 'none';
            d.querySelector('.import textarea').focus();
        }
        const loadedList = d.querySelector('#loadedList');
        if (loadedList) {
            loadedList.textContent = '';
            loadedList.removeAttribute('href');
            loadedList.style.display = 'none';
        }
        restoreListStatuses();
        renderList();
    }
    // ##### AUTOMATISCHE QUICK CHECKS ############################################
    // Aktualisiert die Anzeige und Beschriftung des Quick-Check-Automatikschalters.
    function updateQuickCheckAutoToggle() {
        const button = d.querySelector('.quickCheckAutoToggle');
        const image = d.querySelector('.quickCheckAutoToggleImage');
        if (!button || !image) {
            return;
        }
        const isRunning = quickCheckPromise !== null;
        button.classList.toggle('is-auto', isQuickCheckAuto);
        button.classList.toggle('is-off', !isQuickCheckAuto);
        button.classList.toggle('is-running', isRunning);
        image.src = isRunning
            ? buttonQuickCheckRunningImage
            : isQuickCheckAuto
                ? buttonQuickCheckAutoImage
                : buttonQuickCheckOffImage;
        const title = isRunning
            ? 'Quick Check läuft'
            : isQuickCheckAuto
                ? 'Automatische Quick Checks ausschalten'
                : 'Automatische Quick Checks einschalten';
        button.title = title;
        button.setAttribute('aria-label', title);
    }
    function updateCheckpointAutoToggle() {
        const button = d.querySelector('.checkpointAutoToggle');
        const image = d.querySelector('.checkpointAutoToggleImage');
        if (!button || !image) {
            return;
        }
        button.disabled = !checkpointSettingReady;
        button.setAttribute(
            'aria-disabled',
            String(!checkpointSettingReady)
        );
        button.classList.toggle('is-auto', isCheckpointAuto);
        button.classList.toggle('is-off', !isCheckpointAuto);
        const isBeingCreated = Boolean(
            activeBulkAction &&
            activeBulkAction.isCheckpointPause
        );
        image.src = isBeingCreated
            ? buttonCheckpointIsBeingCreatedImage
            : isCheckpointAuto
                ? buttonCheckpointAutoImage
                : buttonCheckpointOffImage;
        const title = isBeingCreated
            ? 'Checkpoint wird erstellt'
            : isCheckpointAuto
                ? 'Automatische Checkpoints ausschalten'
                : 'Automatische Checkpoints einschalten';
        button.title = title;
        button.setAttribute('aria-label', title);
    }
    function toggleCheckpointAuto() {
        if (!checkpointSettingReady) {
            return;
        }
        isCheckpointAuto = !isCheckpointAuto;
        writeStorageValue(
            CHECKPOINT_AUTO_STORAGE_KEY,
            isCheckpointAuto
        );
        if (activeBulkAction) {
            if (!isCheckpointAuto) {
                if (activeBulkAction.checkpointTimer !== null) {
                    window.clearTimeout(
                        activeBulkAction.checkpointTimer
                    );
                    activeBulkAction.checkpointTimer = null;
                    activeBulkAction.checkpointDueAt = null;
                }
            } else {
                scheduleBulkActionCheckpoint(activeBulkAction);
            }
        }
        updateCheckpointAutoToggle();
        console.info(
            LOGPREFIX,
            `Automatische Checkpoints sind jetzt ${isCheckpointAuto ? 'aktiviert' : 'deaktiviert'}.`
        );
    }
    // Schaltet automatische Quick Checks um und speichert den Zustand.
    function toggleQuickCheckAuto() {
        const wasAutoEnabled = isQuickCheckAuto;
        isQuickCheckAuto = !isQuickCheckAuto;
        writeStorageValue(QUICK_CHECK_AUTO_STORAGE_KEY, isQuickCheckAuto);
        if (!isQuickCheckAuto) {
            automaticQuickCheckPending = false;
            if (automaticQuickCheckTimer !== null) {
                window.clearTimeout(automaticQuickCheckTimer);
                automaticQuickCheckTimer = null;
            }
        } else if (!wasAutoEnabled) {
            // Beim Wechsel von "Aus" auf "Auto" immer sofort eine Prüfung vormerken.
            requestAutomaticQuickCheck();
        }
        updateQuickCheckAutoToggle();
        console.info(LOGPREFIX,`Automatische Quick Checks sind jetzt ${ isQuickCheckAuto ? 'aktiviert' : 'deaktiviert' }.` );
    }
    // ##### MOD-MENÜ-SICHTBARKEIT ###############################################
    // Aktualisiert das Bild und die Beschriftung des Umschalters.
    function updateModMenuToggleImage() {
        const button = d.querySelector('.modMenuToggle');
        const image = d.querySelector('.modMenuToggleImage');
        if (!button || !image) {
            return;
        }
        image.src = isModMenuVisible ? modMenuOnImage : modMenuOffImage;
        image.alt = isModMenuVisible ? 'Mod-Menü eingeschaltet' : 'Mod-Menü ausgeschaltet';
        image.title = isModMenuVisible ? 'Mod-Menü ausblenden' : 'Mod-Menü einblenden';
        button.title = image.title;
        button.setAttribute('aria-label', image.title);
    }
    // Wendet den gespeicherten Sichtbarkeitszustand auf das Mod-Menü an.
    function applyModMenuVisibility() {
        const state = window.__QMD_MOD_MENU_STATE__;
        if (!state) {
            return;
        }
        const displayValue = isModMenuVisible ? '' : 'none';
        if (state.dropdownButton) {
            state.dropdownButton.style.display = displayValue;
        }
        // Die Liste wird bei ausgeblendetem Mod-Menü geschlossen.
        if (state.dropdownList && !isModMenuVisible) {
            state.dropdownList.style.display = 'none';
        }
        updateModMenuToggleImage();
    }
    // Schaltet das Mod-Menü um und speichert den neuen Zustand.
    function toggleModMenuVisibility() {
        isModMenuVisible = !isModMenuVisible;
        writeStorageValue(MOD_MENU_VISIBILITY_STORAGE_KEY, isModMenuVisible);
        applyModMenuVisibility();
        console.log(LOGPREFIX, `Mod-Menü ist jetzt ${ isModMenuVisible ? 'sichtbar' : 'verborgen' }.`);
    }
    // ##### VERSIONS- UND EXTERNE FUNKTIONEN #####################################
    function parseVersion(version) {
        return String(version)
            .trim()
            .split('.')
            .map((part) => {
                const number = Number.parseInt(part, 10);
                return Number.isFinite(number)
                    ? number
                    : 0;
            });
    }
    function compareVersions(firstVersion, secondVersion) {
        const first = parseVersion(firstVersion);
        const second = parseVersion(secondVersion);
        const length = Math.max(first.length, second.length);
        for (
            let index = 0;
            index < length;
            index++
        ) {
            const firstPart = first[index] ?? 0;
            const secondPart = second[index] ?? 0;
            if (firstPart > secondPart) {
                return 1;
            }
            if (firstPart < secondPart) {
                return -1;
            }
        }
        return 0;
    }
    // Prüft die aktuelle Version gegen die Version im Repository.
    async function checkVersion() {
        const versionElement = d.querySelector('#manupdate');
        if (!versionElement) {
            return;
        }
        try {
            const response = await fetchWithTimeout(
                'https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/MagicCleaningTool.user.js',
                { cache: 'no-store' }
            );
            if (!response.ok) {
                throw new Error(`HTTP-Fehler ${response.status}`);
            }
            const versionText = await response.text();
            const match = versionText.match( /^[ \t]*\/\/[ \t]*@version[ \t]+([0-9]+(?:\.[0-9]+)*)[ \t]*$/m );
            if (!match) {
                versionElement.textContent = updateText;
                return;
            }
            const newVersion = match[1];
            const versionComparison = compareVersions(myVersion, newVersion);
            if (versionComparison < 0) {
                versionElement.textContent = `Update verfügbar: ${newVersion}`;
            } else {
                versionElement.textContent = updateText;
            }
        } catch (error) {
            console.error(LOGPREFIX, 'Versionsprüfung fehlgeschlagen:', error);
            versionElement.textContent = updateText;
        }
    }
    function openExternal(url) {
        window.open(url, '_blank', 'noopener,noreferrer');
    }
    // ##### EXPORT UND IMPORT DER TOOL-DATEN #####################################
    function getExportRecordState(key) {
        const storageKeyName = String(key);
        if (storageKeyName === 'myModChannels') {
            return 'mod-channel';
        }
        if (storageKeyName.includes('_skipped') ) {
            return 'skipped';
        }
        if (storageKeyName.includes('_banlist') ) {
            if (storageKeyName === 'banlist' || storageKeyName.endsWith('_banlist') ) {
                return 'banned';
            }
            return 'processed';
        }
        if (storageKeyName.includes('_unbanlist') ) {
            if (storageKeyName === 'unbanlist' || storageKeyName.endsWith('_unbanlist') ) {
                return 'unbanned';
            }
            return 'processed';
        }
        return null;
    }
    function createQmdExportData() {
        const values = {};
        for (const [key, value] of qmdMemoryStore.entries()) {
            values[key] = cloneStorageValue(value);
        }
        return {
            format: QMD_EXPORT_FORMAT,
            version: QMD_EXPORT_VERSION,
            exportedAt: new Date().toISOString(),
            values
        };
    }
    function padDatePart(value) {
        return String(value).padStart(2, '0');
    }
    function getQmdExportFileName() {
        const channelName = activeChannelDisplay || activeChannel || 'kein_kanal';
        const safeChannelName = String(channelName)
            .trim()
            .replace(/[^a-zA-Z0-9_-]+/g, '_')
            .replace(/^_+|_+$/g, '') ||
            'kein_kanal';
        const now = new Date();
        const datePart = [
            now.getFullYear(),
            padDatePart(now.getMonth() + 1),
            padDatePart(now.getDate())
        ].join('-');
        const timePart = [
            padDatePart(now.getHours()),
            padDatePart(now.getMinutes()),
            padDatePart(now.getSeconds())
        ].join('-');
        return `MCT_export_${safeChannelName}_${datePart}_${timePart}.json`;
    }
    async function exportQmdData() {
        try {
            await waitForStorageReady();
            if (getStorageError()) {
                throw getStorageError();
            }
            await flushStorageWrites();
            const exportData = createQmdExportData();
            const json = JSON.stringify(exportData, null, 4);
            const blob = new Blob( [ json ], { type: 'application/json' } );
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = getQmdExportFileName();
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(() => {
                URL.revokeObjectURL(downloadUrl);
            }, 1000);
            console.info(LOGPREFIX,`Export abgeschlossen: ${Object.keys(exportData.values).length} Speicherwerte.`);
        } catch (error) {
            console.error(LOGPREFIX,'Export fehlgeschlagen:', error);
            window.alert('Der Export konnte nicht erstellt werden.');
        }
    }
    function validateQmdImportData(data) {
        if (!data || data.format !== QMD_EXPORT_FORMAT || ![1, 2, QMD_EXPORT_VERSION].includes(data.version) || !data.values || typeof data.values !== 'object' || Array.isArray(data.values) ) {
            throw new Error('Die Datei ist kein gültiger Magic-Cleaning-Tool-Export.');
        }
        return data;
    }
    function mergeImportedValues(existingValues, importedValues) {
        const mergedValues = new Map(existingValues);
        for (const [key, importedValue] of Object.entries(importedValues)) {
            const existingValue = mergedValues.get(key);
            if (Array.isArray(existingValue) && Array.isArray(importedValue) ) {
                mergedValues.set(
                    key,
                    normalizeUserList([
                        ...existingValue,
                        ...importedValue
                    ])
                );
                continue;
            }
            mergedValues.set(
                key,
                cloneStorageValue(importedValue)
            );
        }
        return mergedValues;
    }
    async function importQmdDataFromFile(file) {
        if (!file) {
            return;
        }
        const importMode = window.prompt(
            [
                'Importmodus wählen:',
                '',
                'R = vorhandene Daten ersetzen',
                'M = vorhandene Daten zusammenführen',
                '',
                'Abbrechen = Import abbrechen'
            ].join('\n'),
            'M'
        );
        if (importMode === null) {
            return;
        }
        const normalizedImportMode = importMode .trim() .toLowerCase();
        if (!['r', 'm'].includes(normalizedImportMode)) {
            window.alert('Ungültiger Importmodus. Bitte R für Replace oder M für Merge verwenden.');
            return;
        }
        const replaceExistingData = normalizedImportMode === 'r';
        try {
            await waitForStorageReady();
            if (getStorageError()) {
                throw getStorageError();
            }
            const text = await file.text();
            const importedData = validateQmdImportData( JSON.parse(text) );
            const importedEntries = Object.entries(importedData.values);
            const importedValues = new Map(
                importedEntries.map(([key, value]) => [
                    key,
                    cloneStorageValue(value)
                ])
            );
            const valuesToStore = replaceExistingData
                ? importedValues
                : mergeImportedValues(
                    qmdMemoryStore,
                    importedData.values
                );
            const database = await openQmdDatabase();
            if (replaceExistingData) {
                await clearIndexedDbValues(database);
            }
            await writeIndexedDbValues(
                database,
                valuesToStore.entries()
            );
            if (replaceExistingData) {
                for (let index = localStorage.length - 1; index >= 0; index--) {
                    const prefixedKey = localStorage.key(index);
                    if (prefixedKey && prefixedKey.startsWith(BROWSER_STORAGE_PREFIX) ) {
                        localStorage.removeItem(prefixedKey);
                    }
                }
            }
            qmdMemoryStore.clear();
            for (const [key, value] of valuesToStore.entries()) {
                qmdMemoryStore.set(
                    key,
                    cloneStorageValue(value)
                );
            }
            qmdStorageWritePromise = Promise.resolve();
            qmdStorageError = null;
            if (activeChannel) {
                QMD_bannedUsersStore = normalizeUserList(
                    readStorageValue(
                        `${activeChannel}_${QMD_STORAGE_STATE_BAN}`,
                        []
                    )
                );
                QMD_bannedUsersSet = new Set(
                    QMD_bannedUsersStore
                );
                QMD_unbannedUsersStore = normalizeUserList(
                    readStorageValue(
                        `${activeChannel}_${QMD_STORAGE_STATE_UNBAN}`,
                        []
                    )
                );
                QMD_unbannedUsersSet = new Set(
                    QMD_unbannedUsersStore
                );
            }
            restoreListStatuses();
            renderList();
            console.info(LOGPREFIX,`Import abgeschlossen: ${valuesToStore.size} Speicherwerte.`);
            window.alert(
                replaceExistingData
                    ? 'Replace-Import erfolgreich abgeschlossen.'
                    : 'Merge-Import erfolgreich abgeschlossen.'
            );
        } catch (error) {
            setStorageError(error);
            console.error(LOGPREFIX,'Import fehlgeschlagen:', error);
            window.alert( `Der Import konnte nicht durchgeführt werden:\n${error.message}` );
        }
    }
    function setupStorageImportExportEvents() {
        const exportButton = d.querySelector('.exportDataBtn');
        const importButton = d.querySelector('.importDataBtn');
        const fileInput = d.querySelector('#importDataFile');
        if (!exportButton || !importButton || !fileInput
        ) {
            return;
        }
        exportButton.onclick = exportQmdData;
        importButton.onclick = () => {
            fileInput.value = '';
            fileInput.click();
        };
        fileInput.onchange = () => {
            const file = fileInput.files?.[0];
            if (file) {
                importQmdDataFromFile(file);
            }
        };
    }
    // ##### BUTTON-EVENTS EINRICHTEN ############################################
    function setupButtonEvents() {
        d.querySelector('.banAll').onclick = banAll;
        d.querySelector('.closeBtn').onclick = hide;
        d.querySelector('.unbanAll').onclick = unbanAll;
        d.querySelector('.back').onclick = toggleBack;
        d.querySelector('.cancelAction').onclick = () => { cancelActiveBulkAction('manuell'); };
        d.querySelector('.modMenuToggle').onclick = toggleModMenuVisibility;
        d.querySelector('.quickCheckAutoToggle').onclick = toggleQuickCheckAuto;
        d.querySelector('.checkpointAutoToggle').onclick = toggleCheckpointAuto;
        d.querySelector('.importBtn').onclick = importList;
        d.querySelector('.commanderRoot').onclick = () => openExternal('https://twitch-tools.rootonline.de');
        d.querySelector('.chatstats').onclick = () => openExternal(`https://sullygnome.com/channel/${encodeURIComponent(activeChannel)}`);
        d.querySelector('.nightBot').onclick = () => openExternal('https://nightbot.tv/dashboard');
        d.querySelector('.fossabot').onclick = () => openExternal('https://fossabot.com/');
        d.querySelector('.mooBot').onclick = () => openExternal(`https://moo.bot/${encodeURIComponent(activeChannel)}`);
        d.querySelector('.streamelements').onclick = () => openExternal('https://streamelements.com/dashboard');
        d.querySelector('.streamlabs').onclick = () => openExternal('https://streamlabs.com/dashboard');
        // Verbindet alle verfügbaren Listenbuttons zentral mit ihrem Import.
        LIST_BUTTONS.forEach((listConfig) => {
            const button = d.querySelector(`#${listConfig.id}`);
            if (!button || listConfig.placeholder) {
                return;
            }
            button.onclick = () => importListByNumber(listConfig.number);
        });
        // Der Aktivierungsbutton wird mit der Toggle-Funktion verbunden.
        activateBtn.onclick = toggle;
        // Verarbeitet die dynamisch erzeugten Listenaktionen.
        d.addEventListener('click', (event) => {
            const target = event.target.closest( 'button, .toggleImport, .start' );
            if (!target) {
                return;
            }
            if (target.matches('.ignore') && !activeBulkAction) {
                ignoreItem(target.dataset.user);
            }
            if (target.matches('.ban')) {
                if (!activeBulkAction) {
                    banItem(target.dataset.user);
                }
            }
            if (target.matches('.unban')) {
                if (!activeBulkAction) {
                    unbanItem(target.dataset.user);
                }
            }
            if (target.matches('.usercard')) {
                usercard(target.dataset.user);
            }
            // Das Startbanner öffnet die Auswahl der Bannlisten.
            if (target.matches('.toggleImport, .start') ) {
                toggleImport();
            }
            if (target.matches('.removeModChannel')) {
                removeModChannel(target.dataset.user);
            }
            if (target.matches('.addModChannels')) {
                addModChannel(target.dataset.user);
            }
        });
    }
    setupButtonEvents();
    setupStorageImportExportEvents();
    restoreListStatuses();
    waitForStorageReady()
    .then(() => {
        if (!activeChannel) {
            return;
        }
        QMD_bannedUsersStore = normalizeUserList( readStorageValue(`${activeChannel}_banlist`, []) );
        QMD_bannedUsersSet = new Set(QMD_bannedUsersStore);
        QMD_unbannedUsersStore = normalizeUserList( readStorageValue(`${activeChannel}_unbanlist`, []) );
        QMD_unbannedUsersSet = new Set( QMD_unbannedUsersStore);
        restoreListStatuses();
        renderList();
    })
    .catch((error) => {
        console.error(LOGPREFIX,'Speicherinitialisierung fehlgeschlagen:', error);
    });
    // Markiert manuell eingegebene Banngründe als benutzerdefiniert.
    const banReasonInput = d.querySelector('#banReason');
    if (banReasonInput && banReasonInput.dataset.reasonListenerAttached !== 'true') {
        banReasonInput.dataset.reasonSource = 'empty';
        banReasonInput.addEventListener('input', () => { banReasonInput.dataset.reasonSource = 'custom'; } );
        banReasonInput.dataset.reasonListenerAttached = 'true';
    }
    // ##### IMPORT UND EINGABEVERARBEITUNG #######################################
    function insertText(value) {
        d.querySelector('#textfield').value =
            Array.isArray(value)
                ? value.join('\n')
                : value;
    }
    // Übernimmt Benutzer aus der manuellen Eingabe in die Warteschlange.
    async function importList() {
        await waitForStorageReady();
        if (activeBulkAction) {
            console.warn(LOGPREFIX, 'Manueller Import während einer Sammelaktion blockiert.');
            return;
        }
        lastBulkActionResult = null;
        const importTextarea = d.querySelector('.import textarea');
        if (!importTextarea) {
            return;
        }
        const users = parseUserList(importTextarea.value);
        if (users.length === 0) {
            return;
        }
        activeListAction = 'ban';
        activeListInfo = {
            fileName: 'Manuelle Eingabe',
            listSuffix: 'manual',
            action: 'ban',
            channel: activeChannel,
            banReason: getEffectiveBanReason(
                defaultBanReason
            ),
            users: new Set(users),
            completedUsers: new Set(),
            skippedUsers: new Set()
        };
        addUsersToQueue(
            users,
            activeListInfo.listSuffix,
            false
        );
        importTextarea.value = '';
        toggleImport();
    }
    // Ermittelt eine Listen-Konfiguration anhand ihrer Nummer.
    function getListConfig(number) {
        return LIST_BUTTONS.find(
            (listConfig) =>
                listConfig.number ===
                String(number).padStart(2, '0')
        );
    }
    // Zentrale Importfunktion für alle Listen.
    function importListByNumber(number) {
        const listConfig = getListConfig(number);
        if (!listConfig) {
            console.error(LOGPREFIX, `Keine Konfiguration für Liste ${number} gefunden.`);
            return;
        }
        if (listConfig.placeholder) {
            console.warn(LOGPREFIX, `Liste ${listConfig.number} ist nur ein Platzhalter.`);
            return;
        }
        importMDGGeneric(listConfig);
    }
    // Allgemeine Importfunktion für externe Listen.
    async function importMDGGeneric(listConfig) {
        await waitForStorageReady();
        if (activeBulkAction) {
            console.warn(LOGPREFIX, 'Listenimport während einer Sammelaktion blockiert.');
            return;
        }
        lastBulkActionResult = null;
        const {
            url,
            id: buttonId,
            text: defaultButtonText,
            fileName,
            action = 'ban',
            banReason: listBanReason = defaultBanReason,
            saveSuffix: listSuffix
        } = listConfig;
        if (!isCurrentChannelModerated()) {
            console.warn(LOGPREFIX, 'Listenimport blockiert: Kein moderierbarer Kanal aktiv.');
            return;
        }
        if (activeChannel) {
            const oldStatus = readStorageValue(
                getListStatusStorageKey(activeChannel, listConfig),
                null
            );
            const unknownStatus = {
                ...(oldStatus || {}),
                status: 'unknown',
                total: Number(oldStatus?.total) || 0,
                processed: 0,
                remaining: Number(oldStatus?.total) || 0,
                percentage: 0,
                action: listConfig.action,
                listSuffix: listConfig.saveSuffix,
                fileName: listConfig.fileName,
                checkedAt: null
            };
            // Während des Ladens nur die Anzeige ändern. Der bisher gespeicherte Listenstatus bleibt unverändert.
            applyListStatusToButton(
                listConfig,
                unknownStatus
            );
        }
        const normalizedAction =
            action === 'unban'
                ? 'unban'
                : 'ban';
        const importChannel = activeChannel;
        activeListAction = normalizedAction;
        queueList.clear();
        queueListSources.clear();
        resetActionDurationEstimate();
        activeListInfo = null;
        const statusElement = d.querySelector('#listStatus');
        if (statusElement) {
            statusElement.textContent = 'Liste wird geladen …\nBitte warten …\nDer Listenstatus wird anschließend aktualisiert.';
            statusElement.className = 'list-status running';
            statusElement.style.display = 'block';
        }
        updateListStatus();
        updateBulkActionControls();
        const banReasonInput = d.querySelector('#banReason');
        const currentBanReason = banReasonInput?.value.trim() || '';
        const reasonWasAutomaticallyFilled = banReasonInput?.dataset.reasonSource === 'list';
        const shouldUseListReason = !currentBanReason || reasonWasAutomaticallyFilled;
        if (normalizedAction === 'ban' && banReasonInput && shouldUseListReason) {
            banReasonInput.value = listBanReason;
            banReasonInput.dataset.reasonSource = 'list';
        }
        const effectiveBanReason =
            normalizedAction === 'ban'
                ? (
                    banReasonInput?.value.trim() ||
                    listBanReason ||
                    defaultBanReason
                )
                    .replace(/[\r\n]+/g, ' ')
                    .slice(0, 500)
                : '';
        const sourceButton = d.querySelector( `#${buttonId}` );
        if (sourceButton) {
            sourceButton.disabled = true;
            sourceButton.setAttribute(
                'aria-busy',
                'true'
            );
            sourceButton.textContent = 'Lade …';
        }
        const resetListImportButton = () => {
            if (!sourceButton) {
                return;
            }
            sourceButton.disabled = false;
            sourceButton.removeAttribute('aria-busy');
            sourceButton.textContent = defaultButtonText;
        };
        fetchWithTimeout(url)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP-Fehler ${response.status}`);
                }
                return parseUserListFromResponse(response);
            })
            .then((parsedUsers) => {
                if (activeBulkAction || activeChannel !== importChannel || !isCurrentChannelModerated() ) {
                    console.warn(LOGPREFIX, 'Listenimport wegen Sammelaktion oder Kanalwechsel verworfen.');
                    activeListAction = null;
                    activeListInfo = null;
                    queueList.clear();
                    queueListSources.clear();
                    showListSelectionView();
                    updateBulkActionControls();
                    resetListImportButton();
                    return;
                }
                const storedProcessedUsers = new Set(
                    normalizeUserList(
                        readStorageValue(getListProcessedStorageKey(importChannel, {action: normalizedAction, saveSuffix: listSuffix}), [] )
                    )
                );
                const storedSkippedUsers = new Set(
                    normalizedAction === 'ban'
                        ? normalizeUserList(
                            readStorageValue(getListSkippedStorageKey(importChannel, {action: normalizedAction, saveSuffix: listSuffix}), [] )
                        )
                        : []
                );
                const checkpointKey = getListStorageKey(
                    importChannel,
                    normalizedAction,
                    listSuffix,
                    '_checkpoint'
                );
                const savedCheckpoint = readStorageValue(checkpointKey, null);
                activeListInfo = {
                    fileName,
                    listSuffix,
                    action: normalizedAction,
                    channel: importChannel,
                    banReason: effectiveBanReason,
                    users: parsedUsers,
                    completedUsers: storedProcessedUsers,
                    skippedUsers: storedSkippedUsers,
                    checkpointInfo:
                        savedCheckpoint?.status === 'paused'
                            ? savedCheckpoint
                            : null
                };
                for (const name of parsedUsers) {
                    if (
                        activeListInfo.completedUsers.has(name) ||
                        activeListInfo.skippedUsers.has(name)
                    ) {
                        continue;
                    }
                    if (normalizedAction === 'unban') {
                        userAlreadyUnBanned(name, buttonId, false);
                    } else {
                        addUserToQueue(name, listSuffix, false);
                    }
                }
                const textField = d.querySelector('#textfield');
                if (textField) {
                    textField.value = '';
                }
                if (
                    queueList.size === 0 &&
                    normalizedAction === QMD_ACTION_BAN &&
                    unbanButtonInBanAction
                ) {
                    const currentlyBannedUsers = [
                        ...activeListInfo.users
                    ].filter(
                        (user) => QMD_bannedUsersSet.has(user)
                    );
                    addUsersToQueue(
                        currentlyBannedUsers,
                        listSuffix,
                        false
                    );
                }
                if (queueList.size > 0) {
                    const importDiv = d.querySelector('.import');
                    const body = d.querySelector('.body');
                    if (importDiv && body) {
                        importDiv.style.display = 'none';
                        body.style.display = '';
                    }
                } else {
                    const importedCount = activeListInfo.users.size;
                    const processedCount = activeListInfo.completedUsers.size;
                    const skippedCount = activeListInfo.skippedUsers.size;
                    saveListInfoStatus(importChannel, activeListInfo);
                    const currentStateSet =
                        normalizedAction === 'ban'
                            ? QMD_bannedUsersSet
                            : QMD_unbannedUsersSet;
                    const alreadyInCurrentStateCount = [
                        ...activeListInfo.users
                    ].filter((user) => currentStateSet.has(user)).length;
                    const statusElement = d.querySelector('#listStatus');
                    if (statusElement) {
                        statusElement.textContent = [
                            `${importedCount.toLocaleString('de-DE')} Namen geladen.`,
                            `${alreadyInCurrentStateCount.toLocaleString('de-DE')} Namen befinden sich bereits im aktuellen ${normalizedAction === 'ban' ? 'Ban-' : 'Unban-'}Zustand.`,
                            `${processedCount.toLocaleString('de-DE')} Namen wurden bereits über diese Liste verarbeitet.`,
                            `${skippedCount.toLocaleString('de-DE')} Namen wurden übersprungen.`,
                            'Es gibt keine neuen Namen für eine Aktion.'
                        ].join('\n');
                        statusElement.className = 'list-status complete';
                        statusElement.style.display = 'block';
                    }
                    showListSelectionView();
                    if (isQuickCheckAuto) {
                        requestAutomaticQuickCheck();
                    }
                }
                if (
                    queueList.size === 0 && normalizedAction === 'unban'
                ) {
                    const banReasonInput = d.querySelector('#banReason');
                    if (banReasonInput) {
                        banReasonInput.value = '';
                        banReasonInput.dataset.reasonSource = 'empty';
                    }
                }
                updateListStatus();
                renderList();
                resetListImportButton();
            })
            .catch((error) => {
                console.error(LOGPREFIX, `Liste konnte nicht geladen werden: ${url}`, error);
                activeListAction = null;
                queueList.clear();
                queueListSources.clear();
                activeListInfo = null;
                resetActionDurationEstimate();
                const statusElement = d.querySelector('#listStatus');
                if (statusElement) {
                    statusElement.textContent =
                        'Liste konnte nicht geladen werden.\nBitte Netzwerkverbindung und Listenadresse prüfen.\nEs wurden keine Benutzer übernommen.';
                    statusElement.className = 'list-status cancelled';
                    statusElement.style.display = 'block';
                }
                if (activeChannel === importChannel) {
                    const errorStatus = {
                        status: 'error',
                        total: 0,
                        processed: 0,
                        remaining: 0,
                        percentage: 0,
                        action: normalizedAction,
                        listSuffix,
                        fileName,
                        checkedAt: new Date().toISOString(),
                        error: error.message
                    };
                    writeStorageValue(
                        getListStatusStorageKey(
                            importChannel,
                            {
                                action: normalizedAction,
                                saveSuffix: listSuffix
                            }
                        ),
                        errorStatus
                    );
                    applyListStatusToButton(listConfig, errorStatus);
                }
                const textField = d.querySelector('#textfield');
                if (textField) {
                    textField.value = '';
                }
                showListSelectionView();
                updateBulkActionControls();
                resetListImportButton();
            });
            const loadedList = d.querySelector('#loadedList');
            if (loadedList) {
                loadedList.textContent = fileName;
                loadedList.href = url;
                loadedList.style.display = 'inline-block';
            }
    }
    // ##### WHITELIST LADEN UND PRÜFEN ###########################################
    // Lädt beide Whitelists und führt sie in einem Set zusammen.
    async function loadWhitelist() {
        if (whitelistPromise) {
            return whitelistPromise;
        }
        const parseWhitelist = (data) =>
            data
                .split(/\r?\n/)
                .map((line) => line.trim())
                .filter(
                    (line) =>
                        line &&
                        !line.startsWith('#')
                )
                .map(normalizeUser)
                .filter(isValidUsername);
        const fetchWhitelist = async (url) => {
            const response = await fetchWithTimeout(url);
            if (!response.ok) {
                throw new Error(`HTTP-Fehler ${response.status} beim Laden von ${url}`);
            }
            return response.text();
        };
        // Beide Whitelist-Dateien parallel laden.
        whitelistPromise = Promise.all([
            fetchWhitelist(WHITELISTED_BOTS_URL),
            fetchWhitelist(WHITELISTED_USER_URL)
        ])
            .then(([botsData, userData]) => {
                const botWhitelist = parseWhitelist(botsData);
                const userWhitelist = parseWhitelist(userData);
                // Beide Whitelists in einem gemeinsamen Set zusammenführen.
                whitelistUsers = new Set([
                    ...botWhitelist,
                    ...userWhitelist
                ]);
                console.log(LOGPREFIX, `${whitelistUsers.size} Benutzer aus beiden Whitelists geladen.`);
                return whitelistUsers;
            })
            .catch((error) => {
                console.error(LOGPREFIX, 'Whitelists konnten nicht geladen werden:', error);
                // Beim nächsten Versuch erneut laden.
                whitelistPromise = null;
                throw error;
            });
        return whitelistPromise;
    }
    async function isUserWhitelisted(user) {
        const whitelist = await loadWhitelist();
        const normalizedUser = normalizeUser(user);
        return whitelist.has(normalizedUser);
    }
    // ##### EINZEL- UND MASSENAKTIONEN ###########################################
    async function banAll() {
        if (!isCurrentChannelModerated()) {
            console.warn(LOGPREFIX,'Ban All blockiert: Kein moderierbarer Kanal aktiv.');
            return;
        }
        if (
            activeListAction === 'unban' &&
            !banButtonInUnbanAction
        ) {
            console.warn(LOGPREFIX,'Ban All wurde für eine Unban-Liste blockiert.');
            return;
        }
        if (activeBulkAction || queueList.size === 0 || !activeListInfo
        ) {
            return;
        }
        const action = createBulkAction('ban');
        if (!action) {
            return;
        }
        activeBulkAction = action;
        scheduleBulkActionCheckpoint(action);
        updateBulkActionControls();
        updateListStatus();
        console.log(LOGPREFIX,'Banning all...', action.users);
        let channelCheckCounter = 0;
        try {
            for (const user of action.users) {
                if (isBulkActionCancelled(action)) {
                    break;
                }
                channelCheckCounter++;
                if (channelCheckCounter >= 250
                ) {
                    channelCheckCounter = 0;
                    if (!isCurrentChannelModerated()
                    ) {
                        cancelActiveBulkAction('Moderationskanal nicht mehr verfügbar');
                        break;
                    }
                }
            const actionStartedAt = performance.now();
            const wasBanned = await banItem(user, action);
            // Fehler und Abbruch werden nicht als verarbeitet gezählt.
            if (action.cancelled || isBulkActionCancelled(action)
            ) {
                break;
            }
            action.completed++;
            if (wasBanned) {
                action.successful++;
            } else {
                action.skipped++;
            }
            if (isBulkActionCancelled(action)) {
                break;
            }
            await delay(DELAY_BAN_ACTION);
            // Die Wartezeit gehört zur tatsächlichen Dauer eines vollständigen Aktionsdurchlaufs dazu.
            if (action.completed > ACTION_DURATION_WARMUP_SAMPLES) {
                addActionDurationSample(
                    performance.now() - actionStartedAt
                );
            }
            if ( isBulkActionCancelled(action)
            ) {
                break;
            }
            // updateListStatus();
            updateListStatusThrottled();
            }
        } catch (error) {
            action.failed++;
            action.cancelled = true;
            action.cancelReason = 'Fehler';
            requestAutomaticQuickCheck();
            console.error(LOGPREFIX,'Ban-All-Aktion wurde wegen eines Fehlers beendet:', error);
        } finally {
            updateListStatusThrottled(true);
            await finishBulkAction(action);
        }
    }
    async function unbanAll() {
        if (!isCurrentChannelModerated()) {
            console.warn(LOGPREFIX,'Unban All blockiert: Kein moderierbarer Kanal aktiv.');
            return;
        }
        if (
            activeListAction === 'ban' &&
            !unbanButtonInBanAction
        ) {
            console.warn(LOGPREFIX,'Unban All wurde für eine Bannliste blockiert.');
            return;
        }
        if (activeBulkAction || !activeListInfo || !activeListInfo.users) {
            return;
        }
        if (activeListAction === QMD_ACTION_BAN) {
            const usersToUnban = [...activeListInfo.users].filter(
                (user) => QMD_bannedUsersSet.has(user)
            );
            if (usersToUnban.length === 0) {
                console.info(
                    LOGPREFIX,
                    'Unban All: Keine aktuell gebannten Namen aus dieser Bannliste gefunden.'
                );
                return;
            }
            queueList.clear();
            queueListSources.clear();
            for (const user of usersToUnban) {
                queueList.add(user);
                queueListSources.set(
                    user,
                    new Set([activeListInfo.listSuffix])
                );
            }
            renderList();
        }
        if (queueList.size === 0) {
            return;
        }
        const action = createBulkAction('unban');
        if (!action) {
            return;
        }
        activeBulkAction = action;
        scheduleBulkActionCheckpoint(action);
        updateBulkActionControls();
        // updateListStatus();
        updateListStatusThrottled();
        console.log(LOGPREFIX,'Unbanning all...', action.users);
        let channelCheckCounter = 0;
        try {
            for (const user of action.users) {
                if (isBulkActionCancelled(action)) {
                    break;
                }
                channelCheckCounter++;
                if (channelCheckCounter >= 250) {
                    channelCheckCounter = 0;
                    if (!isCurrentChannelModerated() ) {
                        cancelActiveBulkAction('Moderationskanal nicht mehr verfügbar');
                        break;
                    }
                }
                const actionStartedAt = performance.now();
                const wasUnbanned = await unbanItem(user, action);
                if (action.cancelled || isBulkActionCancelled(action) ) {
                    break;
                }
                action.completed++;
                if (wasUnbanned) {
                    action.successful++;
                } else {
                    action.skipped++;
                }
                updateListStatusThrottled();
                if (isBulkActionCancelled(action)) {
                    break;
                }
                await delay(DELAY_UNBAN_ACTION);
                // Auch die Unban-Verzögerung wird in die Messung einbezogen.
                if (action.completed > ACTION_DURATION_WARMUP_SAMPLES) {
                    addActionDurationSample(
                        performance.now() - actionStartedAt
                    );
                }
                if (isBulkActionCancelled(action) ) {
                    break;
                }
                updateListStatusThrottled();
            }
        } catch (error) {
            action.failed++;
            action.cancelled = true;
            action.cancelReason = 'Fehler';
            requestAutomaticQuickCheck();
            console.error(LOGPREFIX,'Unban-All-Aktion wurde wegen eines Fehlers beendet:', error);
        } finally {
            updateListStatus();
            await finishBulkAction(action);
        }
    }
    function usercard(user) {
        const normalizedUser = normalizeUser(user);
        if (!activeChannel || !isValidUsername(normalizedUser) ) {
            console.warn(LOGPREFIX, 'Usercard konnte nicht geöffnet werden:', normalizedUser);
            return;
        }
        const usercardUrl = `https://www.twitch.tv/popout/${encodeURIComponent(activeChannel)}/viewercard/${encodeURIComponent(normalizedUser)}`;
        console.log(LOGPREFIX, 'Öffne Usercard:', usercardUrl);
        openExternal(usercardUrl);
    }
    function ignoreItem(user) {
        const normalizedUser = normalizeUser(user);
        console.log(LOGPREFIX, 'Ignore user:', normalizedUser);
        const listInfo = activeListInfo;
        queueList.delete(normalizedUser);
        queueListSources.delete(normalizedUser);
        ignoredList.add(normalizedUser);
        if (listInfo && listInfo.users.has(normalizedUser) && !listInfo.completedUsers.has(normalizedUser) ) {
            listInfo.skippedUsers.add(normalizedUser);
            if (listInfo.action === 'ban' && listInfo.listSuffix ) {
                const skippedUsers = normalizeUserList( readStorageValue(getListSkippedStorageKey(activeChannel, listInfo), []) );
                if (!skippedUsers.includes(normalizedUser) ) {
                    skippedUsers.push(normalizedUser);
                }
                writeStorageValue( getListSkippedStorageKey(activeChannel, listInfo), skippedUsers );
            }
        }
        renderList();
    }
    function unbanItem(user, action = null) {
        if (action && isBulkActionCancelled(action) ) {
            return false;
        }
        if (!isCurrentChannelModerated()) {
            console.warn(LOGPREFIX, 'Unban blockiert: Der aktuelle Kanal ist nicht moderierbar.');
            return false;
        }
        const actionChannel = action?.channel || activeChannel;
        const normalizedUser = normalizeUser(user);
        if (!isValidUsername(normalizedUser)) {
            console.warn(LOGPREFIX, `Ungültiger Benutzername für Unban ignoriert: ${normalizedUser}`);
            return false;
        }
        console.log(LOGPREFIX, 'Unban user:', normalizedUser);
        if (!actionChannel || activeChannel !== actionChannel || getModeratedChannel() !== actionChannel || ( action && isBulkActionCancelled(action) ) ) {
            console.warn(LOGPREFIX, `Unban von ${normalizedUser} wurde vor dem Senden abgebrochen.`);
            return false;
        }
        try {
            sendMessage(`/unban ${normalizedUser}`);
        } catch (error) {
            console.error(LOGPREFIX,`Unban-Befehl für ${normalizedUser} konnte nicht gesendet werden:`, error);
            if (action) {
                action.failed++;
                action.cancelled = true;
                action.cancelReason = 'Fehler beim Senden';
            }
            requestAutomaticQuickCheck();
            return false;
        }
        if (!actionChannel || activeChannel !== actionChannel || getModeratedChannel() !== actionChannel) {
            console.warn(LOGPREFIX, `Unban von ${normalizedUser} wurde wegen eines Kanalwechsels nicht gespeichert.`);
            return false;
        }
        if (action && isBulkActionCancelled(action) ) {
            return false;
        }
        if (!action || activeBulkAction === action ) {
            queueList.delete(normalizedUser);
            queueListSources.delete(normalizedUser);
        }
        if (!QMD_unbannedUsersSet.has(normalizedUser) ) {
            QMD_unbannedUsersSet.add(normalizedUser);
            QMD_unbannedUsersStore.push(normalizedUser);
        }
        if (QMD_bannedUsersSet.delete(normalizedUser) ) {
            QMD_bannedUsersStore =
                QMD_bannedUsersStore.filter(
                    (storedUser) =>
                        storedUser !== normalizedUser
                );
        }
        writeStorageValue(`${actionChannel}_unbanlist`, QMD_unbannedUsersStore);
        writeStorageValue(`${actionChannel}_banlist`, QMD_bannedUsersStore);
        const processedListInfo = action?.listInfo || activeListInfo;
        if (action) {
            const isUndoingBanList =
                action.action === QMD_ACTION_UNBAN &&
                action.listInfo.action === QMD_ACTION_BAN;
            if (isUndoingBanList) {
                action.reopenedUsers.add(normalizedUser);
                action.processedUsers.delete(normalizedUser);
                action.listInfo.completedUsers.delete(normalizedUser);
                action.listInfo.skippedUsers.delete(normalizedUser);
                if (
                    activeListInfo &&
                    activeListInfo.action === QMD_ACTION_BAN &&
                    activeListInfo.users.has(normalizedUser)
                ) {
                    activeListInfo.completedUsers.delete(normalizedUser);
                    activeListInfo.skippedUsers.delete(normalizedUser);
                }
            } else {
                action.processedUsers.add(normalizedUser);
                action.listInfo.completedUsers.add(normalizedUser);
                if (
                    activeListInfo &&
                    activeListInfo.action === QMD_ACTION_UNBAN &&
                    activeListInfo.users.has(normalizedUser)
                ) {
                    activeListInfo.completedUsers.add(normalizedUser);
                }
            }
            action.storageChanges++;
        } else if (
            activeListInfo &&
            activeListInfo.action === QMD_ACTION_UNBAN &&
            activeListInfo.users.has(normalizedUser)
        ) {
            activeListInfo.completedUsers.add(normalizedUser);
        } else if (activeListInfo && activeListInfo.action === 'unban' && activeListInfo.users.has(normalizedUser) ) {
            activeListInfo.completedUsers.add(normalizedUser);
        }
        if (!action && processedListInfo && processedListInfo.listSuffix ) {
            addUserToListStorage(actionChannel, 'unban', processedListInfo.listSuffix, normalizedUser);
            writeStorageValue(`${actionChannel}_unbanlist`, QMD_unbannedUsersStore);
            writeStorageValue(`${actionChannel}_banlist`, QMD_bannedUsersStore);
        }
        if (!action) {
            renderList();
        }
        return true;
    }
    function removeModChannel(user) {
        const normalizedUser = normalizeUser(user);
        if (!isValidUsername(normalizedUser)) {
            console.warn(LOGPREFIX, `Ungültiger Mod-Kanal kann nicht entfernt werden: ${normalizedUser}`);
            return;
        }
        console.log(LOGPREFIX, 'Remove User from ModChannels:', normalizedUser);
        queueList.delete(normalizedUser);
        queueListSources.delete(normalizedUser);
        QMD_modChannelStore =
            QMD_modChannelStore.filter(
                (channel) =>
                    normalizeUser(channel) !==
                    normalizedUser
            );
        writeStorageList('myModChannels', QMD_modChannelStore);
        if (typeof window.refreshQMDModMenu === 'function' ) {
            window.refreshQMDModMenu();
        }
        renderList();
    }
    async function banItem(user, action = null ) {
        if (action && isBulkActionCancelled(action) ) {
            return false;
        }
        if (!isCurrentChannelModerated()) {
            console.warn(LOGPREFIX, 'Ban blockiert: Der aktuelle Kanal ist nicht moderierbar.');
            return false;
        }
        const actionChannel = action?.channel || activeChannel;
        const normalizedUser = normalizeUser(user);
        if (!isValidUsername(normalizedUser)) {
            console.warn(LOGPREFIX, `Ungültiger Benutzername ignoriert: ${normalizedUser}`);
            if (!action) {
                queueList.delete(normalizedUser);
                queueListSources.delete(normalizedUser);
                renderList();
            }
            return false;
        }
        const listInfo = action?.listInfo || activeListInfo;
        const sourceMap = action?.sources || queueListSources;
        const listSuffixes = sourceMap.get(normalizedUser) || new Set();
        if (QMD_bannedUsersSet.has(normalizedUser)) {
            if (action) {
                action.skippedUsers.add(normalizedUser);
                action.listInfo.skippedUsers.add(normalizedUser);
                if (activeListInfo && activeListInfo.action === 'ban' && activeListInfo.users.has(normalizedUser) ) {
                    activeListInfo.skippedUsers.add(normalizedUser);
                }
                action.storageChanges++;
            } else if (activeListInfo && activeListInfo.action === 'ban' && activeListInfo.users.has(normalizedUser) ) {
                activeListInfo.skippedUsers.add(normalizedUser);
            }
            if (!action || activeBulkAction === action) {
                queueList.delete(normalizedUser);
                queueListSources.delete(normalizedUser);
                if (!action) {
                    renderList();
                }
            }
            return false;
        }
        try {
            const whitelisted = await isUserWhitelisted(normalizedUser);
            if (action && isBulkActionCancelled(action) ) {
                return false;
            }
            if (whitelisted) {
                console.log(LOGPREFIX, `${normalizedUser} steht auf der Whitelist und wird nicht gebannt.`);
                if (action) {
                    action.skippedUsers.add(normalizedUser);
                    action.listInfo.skippedUsers.add(normalizedUser);
                    if (activeListInfo && activeListInfo.action === 'ban' && activeListInfo.users.has(normalizedUser) ) {
                        activeListInfo.skippedUsers.add(normalizedUser);
                    }
                }
                if (action) {
                    action.storageChanges++;
                } else {
                    for (const listSuffix of listSuffixes) {
                        addUserToListStorage(actionChannel, 'ban', listSuffix, normalizedUser, '_skipped' );
                    }
                }
                if (!action || activeBulkAction === action) {
                    queueList.delete(normalizedUser);
                    queueListSources.delete(normalizedUser);
                    if (!action) {
                        renderList();
                    }
                }
                return false;
            }
        } catch (error) {
            console.error(LOGPREFIX,`Ban von ${normalizedUser} wurde abgebrochen, weil die Whitelist nicht geprüft werden konnte.`, error);
            if (action) {
                action.failed++;
                action.cancelled = true;
                action.cancelReason = 'Whitelist konnte nicht geprüft werden';
            }
            requestAutomaticQuickCheck();
            return false;
        }
        const storedBanReason =
            listInfo?.action === 'ban'
                ? listInfo.banReason
                : '';
        const safeReason = storedBanReason || defaultBanReason;
        if (action && isBulkActionCancelled(action) ) {
            return false;
        }
        try {
            if (!actionChannel || activeChannel !== actionChannel || getModeratedChannel() !== actionChannel ) {
                console.warn(LOGPREFIX, `Ban von ${normalizedUser} wurde wegen eines Kanalwechsels abgebrochen.` );
                return false;
            }
            sendMessage(`/ban ${normalizedUser} ${safeReason}`);
        } catch (error) {
            console.error(LOGPREFIX,`Ban-Befehl für ${normalizedUser} konnte nicht gesendet werden:`, error);
            if (action) {
                action.failed++;
                action.cancelled = true;
                action.cancelReason = 'Fehler beim Senden';
            }
            requestAutomaticQuickCheck();
            return false;
        }
        if (action && isBulkActionCancelled(action) ) {
            return false;
        }
        if (!actionChannel || activeChannel !== actionChannel || getModeratedChannel() !== actionChannel ) {
            console.warn(LOGPREFIX, `Ban von ${normalizedUser} wurde nach dem Senden nicht gespeichert, weil der Moderationskanal gewechselt wurde.` );
            return false;
        }
        if (action) {
            action.processedUsers.add(normalizedUser);
            action.listInfo.completedUsers.add(normalizedUser);
            if (activeListInfo && activeListInfo.action === 'ban' && activeListInfo.users.has(normalizedUser) ) {
                activeListInfo.completedUsers.add(normalizedUser);
            }
        } else if (activeListInfo && activeListInfo.action === 'ban' && activeListInfo.users.has(normalizedUser) ) {
            activeListInfo.completedUsers.add(normalizedUser);
        }
        if (!action || activeBulkAction === action) {
            queueList.delete(normalizedUser);
            queueListSources.delete(normalizedUser);
            if (!action) {
                renderList();
            }
        }
        if (!QMD_bannedUsersSet.has(normalizedUser) ) {
            QMD_bannedUsersSet.add(normalizedUser);
            QMD_bannedUsersStore.push(normalizedUser);
        }
        // Ein erfolgreicher Ban macht einen früheren Unban-Status ungültig.
        if (QMD_unbannedUsersSet.delete(normalizedUser) ) {
            QMD_unbannedUsersStore = QMD_unbannedUsersStore.filter( (storedUser) => storedUser !== normalizedUser );
        }
        if (action) {
            action.storageChanges++;
        } else {
            writeStorageValue(`${actionChannel}_banlist`, QMD_bannedUsersStore);
            writeStorageValue(`${actionChannel}_unbanlist`, QMD_unbannedUsersStore);
            for (const listSuffix of listSuffixes) {
                addUserToListStorage(actionChannel, 'ban', listSuffix, normalizedUser);
            }
        }
        if (!action && activeListInfo && activeListInfo.users.has(normalizedUser) ) {
            activeListInfo.skippedUsers.delete(normalizedUser);
        }
        renderList();
        return true;
    }
    function addModChannel(user) {
        const displayUser = String(user ?? '').trim();
        const normalizedUser = normalizeUser(displayUser);
        if (!isValidUsername(normalizedUser)) {
            console.warn(LOGPREFIX, `Ungültiger Mod-Kanal wurde ignoriert: ${normalizedUser}`);
            return;
        }
        const channelAlreadyStored =
            QMD_modChannelStore.some(
                (channel) =>
                    normalizeUser(channel) ===
                    normalizedUser
            );
        if (!channelAlreadyStored) {
            console.log(LOGPREFIX, `${displayUser} zu ModChannels hinzugefügt`);
            queueList.delete(normalizedUser);
            QMD_modChannelStore.push(displayUser);
            QMD_modChannelStore = sortAndStoreModChannels(QMD_modChannelStore);
            if (typeof window.refreshQMDModMenu === 'function' ) {
                window.refreshQMDModMenu();
            }
            renderList();
        } else {
            console.log(LOGPREFIX, `Benutzer ${normalizedUser} ist bereits in den ModChannels.`);
        }
    }
    // ##### NACHRICHTEN AN DEN TWITCH-CHAT SENDEN ###############################
    function sendMessage(message) {
        if (!isCurrentChannelModerated()) {
            throw new Error('Moderationsaktion blockiert: Der aktuelle Kanal ist nicht moderierbar.');
        }
        sendMessageSlate(message);
    }
    // Sendet eine Nachricht über den Slate-Editor von Twitch.
    function sendMessageSlate(message) {
        const normalizedMessage = String(message ?? '').trim();
        if (!normalizedMessage) {
            throw new Error('Leere Chat-Nachricht wurde blockiert.');
        }
        const editor = document.querySelector('[data-slate-editor="true"]');
        if (!(editor instanceof HTMLElement) || editor.getAttribute('contenteditable') !== 'true' ) {
            throw new Error('Keine aktive Chat-Eingabe gefunden.');
        }
        editor.focus();
        if (typeof InputEvent === 'undefined' || typeof KeyboardEvent === 'undefined' ) {
            throw new Error('Der Browser unterstützt die benötigten Chat-Events nicht.' );
        }
        editor.dispatchEvent(new InputEvent(
                'beforeinput', {
                    bubbles: true, data: normalizedMessage, inputType: 'insertText'
                }
            )
        );
        editor.dispatchEvent(new InputEvent(
                'input', {
                    bubbles: true, data: normalizedMessage, inputType: 'insertText'
                }
            )
        );
        editor.dispatchEvent(new KeyboardEvent(
                'keydown', {
                    bubbles: true, key: 'Enter', code: 'Enter', keyCode: 13, which: 13
                }
            )
        );
    }
    // Aktiviert oder deaktiviert die Sammelbuttons abhängig vom aktuellen Modus.
    function updateBulkActionControls() {
        const isRunning = activeBulkAction !== null;
        const banAllButton = d.querySelector('.banAll');
        const unbanAllButton = d.querySelector('.unbanAll');
        const cancelButton = d.querySelector('.cancelAction');
        const backButton = d.querySelector('.back');
        const importButton = d.querySelector('.importBtn');
        const hasQueueItems = queueList.size > 0;
        if (banAllButton) {
            const shouldDisable = isRunning || !hasQueueItems || (activeListAction === 'unban' && !banButtonInUnbanAction);
            banAllButton.disabled = shouldDisable;
            banAllButton.setAttribute('aria-disabled', String(shouldDisable));
        }
        if (unbanAllButton) {
            const shouldDisable = isRunning || !hasQueueItems || (activeListAction === 'ban' && !unbanButtonInBanAction);
            unbanAllButton.disabled = shouldDisable;
            unbanAllButton.setAttribute('aria-disabled', String(shouldDisable));
        }
        LIST_BUTTONS.forEach((listConfig) => {
            const button = d.querySelector(`#${listConfig.id}`);
            if (!button || listConfig.placeholder) {
                return;
            }
            button.disabled = isRunning;
            button.setAttribute('aria-disabled', String(isRunning) );
        });
        if (cancelButton) {
            cancelButton.hidden = !isRunning;
            cancelButton.disabled = !isRunning;
            cancelButton.setAttribute('aria-disabled', String(!isRunning));
        }
        if (backButton) {
            backButton.disabled = isRunning;
            backButton.setAttribute('aria-disabled', String(isRunning) );
        }
        if (importButton) {
            importButton.disabled = isRunning;
            importButton.setAttribute('aria-disabled', String(isRunning) );
        }
    }
    // Ermittelt den wirksamen Banngrund für eine Aktion.
    function getEffectiveBanReason(fallbackReason = defaultBanReason) {
        const banReasonInput = d.querySelector('#banReason');
        const enteredReason = banReasonInput?.value.trim();
        const reason = enteredReason || fallbackReason || defaultBanReason;
        return reason
            .replace(/[\r\n]+/g, ' ')
            .slice(0, 500);
    }
    // ##### HILFSFUNKTIONEN FÜR DIE ZEITBERECHNUNG ###############################
    function formatEstimatedDuration(milliseconds) {
        if (!Number.isFinite(milliseconds) || milliseconds <= 0 ) {
            return 'weniger als 1 Minute';
        }
        const totalSeconds = Math.max( 1, Math.ceil(milliseconds / 1000) );
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor( (totalSeconds % 3600) / 60 );
        const seconds = totalSeconds % 60;
        const parts = [];
        if (hours > 0) {
            parts.push(
                `${hours} ${
                    hours === 1 ? 'Stunde' : 'Stunden'
                }`
            );
        }
        if (minutes > 0) {
            parts.push(
                `${minutes} ${
                    minutes === 1 ? 'Minute' : 'Minuten'
                }`
            );
        }
        // Sekunden nur bei einer geschätzten Dauer unter einer Minute anzeigen.
        if (hours === 0 && minutes === 0 && seconds > 0 ) {
            parts.push(
                `${seconds} ${
                    seconds === 1 ? 'Sekunde' : 'Sekunden'
                }`
            );
        }
        return parts.join(' ');
    }
    function resetActionDurationEstimate() {
        actionDurationSamples = [];
        smoothedActionDuration = null;
    }
    function getMedian(values) {
        if (!Array.isArray(values) || values.length === 0) {
            return ACTION_DURATION_FALLBACK;
        }
        const sortedValues = [...values].sort( (first, second) => first - second );
        const middleIndex = Math.floor( sortedValues.length / 2 );
        if (sortedValues.length % 2 === 0) {
            return (
                sortedValues[middleIndex - 1] +
                sortedValues[middleIndex]
            ) / 2;
        }
        return sortedValues[middleIndex];
    }
    function getAverageActionDuration() {
        if (actionDurationSamples.length === 0) {
            return ACTION_DURATION_FALLBACK;
        }
        const medianDuration = getMedian(actionDurationSamples);
        if (!Number.isFinite(smoothedActionDuration) || smoothedActionDuration <= 0 ) {
            smoothedActionDuration = medianDuration;
        }
        // Der Median verhindert, dass einzelne sehr langsame oder sehr schnelle Aktionen die Schätzung verfälschen. Der geglättete Wert sorgt zusätzlich für eine ruhige Anzeige.
        return ( smoothedActionDuration * 0.65 + medianDuration * 0.35 );
    }
    function getStableEstimatedDuration(action, remaining) {
        if (!action || remaining <= 0) {
            return 0;
        }
        const now = performance.now();
        const rawEstimatedDuration = remaining * getAverageActionDuration();
        if (!Number.isFinite(action.estimatedRemainingMs)) {
            action.estimatedRemainingMs = rawEstimatedDuration;
            action.estimatedRemainingUpdatedAt = now;
            action.lastEtaRecalculationAt = now;
            return action.estimatedRemainingMs;
        }
        const elapsedSinceUpdate = Math.max(0, now - action.estimatedRemainingUpdatedAt);
        action.estimatedRemainingMs = Math.max(0, action.estimatedRemainingMs - elapsedSinceUpdate);
        action.estimatedRemainingUpdatedAt = now;
        if (now - action.lastEtaRecalculationAt >= ETA_REFRESH_INTERVAL) {
            action.estimatedRemainingMs = action.estimatedRemainingMs * (1 - ETA_SMOOTHING_ALPHA) + rawEstimatedDuration * ETA_SMOOTHING_ALPHA;
            action.lastEtaRecalculationAt = now;
        }
        return action.estimatedRemainingMs;
    }
    function addActionDurationSample(duration) {
        if (!Number.isFinite(duration) || duration <= 0 ) {
            return;
        }
        const limitedDuration = Math.min(Math.max(duration, ACTION_DURATION_MIN), ACTION_DURATION_MAX);
        actionDurationSamples.push(limitedDuration);
        if (actionDurationSamples.length > ACTION_DURATION_SAMPLE_SIZE ) {
            actionDurationSamples.shift();
        }
        if (!Number.isFinite(smoothedActionDuration) || smoothedActionDuration <= 0 ) {
            smoothedActionDuration = limitedDuration;
            return;
        }
        // Exponentiell gewichteter gleitender Durchschnitt. Neue Werte werden berücksichtigt, ohne die Anzeige springen zu lassen.
        smoothedActionDuration = smoothedActionDuration * (1 - ACTION_DURATION_EWMA_ALPHA) + limitedDuration * ACTION_DURATION_EWMA_ALPHA;
    }
    let lastStatusUpdateAt = 0;
    const STATUS_UPDATE_INTERVAL = 200;
    function updateListStatusThrottled(force = false) {
        const now = performance.now();
        if (!force && now - lastStatusUpdateAt < STATUS_UPDATE_INTERVAL ) {
            return;
        }
        lastStatusUpdateAt = now;
        updateListStatus();
    }
    // Aktualisiert die Statusanzeige der aktuell geladenen Liste.
    function updateListStatus() {
        const statusElement = d.querySelector('#listStatus');
        if (!statusElement) {
            return;
        }
        if (lastBulkActionResult && !activeBulkAction && !lastBulkActionResult.cancelled ) {
            statusElement.textContent = getBulkActionStatusText( lastBulkActionResult );
            statusElement.className = 'list-status complete';
            statusElement.style.display = 'block';
            return;
        }
        if (activeBulkAction) {
            const action = activeBulkAction;
            const actionTotal = action.total ?? action.users.length;
            const actionCompleted = Math.min(action.completed, actionTotal);
            const remaining = Math.max(0, actionTotal - actionCompleted);
            const listTotal = action.listTotal ?? action.listInfo.users.size;
            const actionText = action.action === QMD_ACTION_UNBAN ? 'Entbann-Aktion' : 'Bann-Aktion';
            const checkpointCountdown = getCheckpointCountdownText(action);
            const actionRunningText = action.isCheckpointPause
                ? 'Checkpoint wird gespeichert; Aktion pausiert.'
                : checkpointCountdown
                    ? `${actionText} läuft. Nächster Checkpoint wird in ${checkpointCountdown} erstellt.`
                    : `${actionText} läuft.`;
            const countsText = [
                `Erfolgreich: ${(action.successful || 0).toLocaleString('de-DE')}`,
                `Übersprungen: ${(action.skipped || 0).toLocaleString('de-DE')}`,
                `Fehler: ${(action.failed || 0).toLocaleString('de-DE')}`
            ].join(' · ');
            const estimatedDuration = remaining === 0 ? '0 Sekunden' : formatEstimatedDuration(getStableEstimatedDuration(action, remaining));
            const reasonText = action.action === QMD_ACTION_UNBAN
                ? 'Banngrund: Bei einer Entbann-Aktion nicht anwendbar.'
                : `Banngrund: ${action.listInfo?.banReason || defaultBanReason}`;
            statusElement.textContent = [
                actionRunningText,
                `Gesamtumfang der Liste: ${listTotal.toLocaleString('de-DE')} Namen.`,
                `Bereits vor dieser Aktion verarbeitet oder übersprungen: ${(action.initiallyHandledCount || 0).toLocaleString('de-DE')}.`,
                `Aktuelle Aktion: ${actionCompleted.toLocaleString('de-DE')} von ${actionTotal.toLocaleString('de-DE')} Einträgen bearbeitet.`,
                countsText,
                `${remaining.toLocaleString('de-DE')} Einträge verbleiben. Voraussichtliche Dauer: ca. ${estimatedDuration}.`,
                reasonText
            ].join('\n');
            statusElement.className = 'list-status running';
            statusElement.style.display = 'block';
            return;
        }
        if (!activeListInfo || !activeListInfo.users || activeListInfo.users.size === 0 ) {
            statusElement.textContent = '';
            statusElement.className = 'list-status';
            statusElement.style.display = 'none';
            return;
        }
        const listUsers = activeListInfo.users;
        const totalCount = listUsers.size;
        const {completedUsers, skippedUsers} = getDisjointListState(activeListInfo);
        const skippedCount = skippedUsers.size;
        const completedCount = completedUsers.size;
        const processedCount = completedCount + skippedCount;
        const remainingCount = Math.max(0, totalCount - processedCount);
        const actionWord = activeListInfo.action === 'unban' ? 'verarbeitet beziehungsweise entbannt' : 'verarbeitet beziehungsweise gebannt';
        const channelName = activeListInfo.channel || activeChannel || 'aktuellen Kanal';
        const reasonText =
            activeListInfo.action === 'unban'
                ? 'Bei dieser Liste wird kein Banngrund angewandt.'
                : `Es wird bei jedem Bann der Grund: \u25B6 ${
                    activeListInfo.banReason ||
                    defaultBanReason
                } \u25C0 hinterlegt.`;
        // Erstellt den sichtbaren Status- und Fortschrittstext.
        let statusText = `Es wurden ${totalCount.toLocaleString('de-DE')} Namen geladen, davon sind ${processedCount.toLocaleString('de-DE')} Namen bei \u25B6 ${channelName} \u25C0 ${actionWord}.`;
        if (activeListInfo.checkpointInfo?.status === 'paused') {
            const checkpointDate = formatListStatusDate(activeListInfo.checkpointInfo.pausedAt);
            statusText += [
                '',
                `Checkpoint gespeichert: ${checkpointDate}.`,
                'Die Sammelaktion ist pausiert. Zum Fortsetzen die Sammelaktion manuell erneut starten.'
            ].join('\n');
        }
        let progressText = '';
        if (remainingCount > 0) {
            if (skippedCount > 0) {
                progressText += `Übersprungen: ${ skippedCount.toLocaleString('de-DE') }. `;
            }
            const averageActionDuration = getAverageActionDuration();
            const estimatedDuration = remainingCount * averageActionDuration;
            progressText += `Verbleibend: ${ remainingCount.toLocaleString('de-DE') } … `;
            progressText += `Voraussichtliche Dauer: ca. ${ formatEstimatedDuration( estimatedDuration ) }.`;
        } else {
            progressText += 'Liste vollständig abgearbeitet.';
        }
        statusText += `\n${progressText}`;
        statusText += `\n${reasonText}`;
        const handledCount = processedCount + skippedCount;
        let listStatusClass = 'incomplete';
        if (activeBulkAction) {
            listStatusClass = 'running';
        } else if (lastBulkActionResult && lastBulkActionResult.cancelled ) {
            listStatusClass = 'cancelled';
        } else if (remainingCount === 0) {
            listStatusClass = 'complete';
        } else if (handledCount > 0) {
            listStatusClass = 'partial';
        }
        statusElement.textContent = statusText;
        statusElement.className = `list-status ${listStatusClass}`;
        statusElement.style.display = 'block';
        if (remainingCount === 0) {
            const completeText = 'Liste vollständig abgearbeitet.';
            const textNode = statusElement.firstChild;
            if (textNode && textNode.nodeType === Node.TEXT_NODE ) {
                const textValue = textNode.nodeValue;
                const textIndex = textValue.indexOf(completeText);
                if (textIndex !== -1) {
                    const fragment = document.createDocumentFragment();
                    fragment.appendChild(document.createTextNode(textValue.slice(0, textIndex)));
                    const completeMessage = document.createElement('span');
                    completeMessage.className = 'list-status-complete-message';
                    completeMessage.textContent = completeText;
                    fragment.appendChild( completeMessage );
                    fragment.appendChild(document.createTextNode(textValue.slice(textIndex + completeText.length )));
                    statusElement.replaceChild(fragment, textNode);
                }
            }
        }
    }
    // ##### LISTENANZEIGE UND RENDERING ##########################################
    function renderList() {
        updateListStatus();
        const importDiv = d.querySelector('.import');
        const backButton = d.querySelector('.back');
        const listElement = d.querySelector('.list');
        if (!listElement) {
            return;
        }
        const isSelectionView = importDiv && importDiv.style.display !== 'none';
        const hasActiveList = queueList.size > 0 || Boolean(activeListInfo);
        const checkpointButton = d.querySelector('.checkpointAutoToggle');
        if (checkpointButton) {
            checkpointButton.hidden = isSelectionView || !hasActiveList;
        }
        const storageButtons = ['.exportDataBtn', '.importDataBtn'];
        storageButtons.forEach((selector) => {
            const button = d.querySelector(selector);
            if (!button) {
                return;
            }
            button.hidden = !isSelectionView;
        });
        const buttonsToToggle = ['.banAll', '.unbanAll'];
        buttonsToToggle.forEach((selector) => {
            const button = d.querySelector(selector);
            if (!button) {
                return;
            }
            button.style.display =
                queueList.size > 0
                    ? ''
                    : 'none';
        });
        const cancelButton = d.querySelector('.cancelAction');
        if (cancelButton) {
            cancelButton.style.display =
                activeBulkAction
                    ? ''
                    : 'none';
            cancelButton.hidden =
                !activeBulkAction;
        }
        const navigationDisplay = isSelectionView || hasActiveList ? '' : 'none';
        if (backButton) {
            backButton.style.display =
                navigationDisplay;
        }
        updateBulkActionControls();
        const visibleItems = [];
        let visibleItemIndex = 0;
        for (const item of queueList) {
            if (visibleItemIndex >= MAX_VISIBLE_LIST_ITEMS) {
                break;
            }
            visibleItems.push(item);
            visibleItemIndex++;
        }
        const hiddenItemCount = Math.max(0, queueList.size - visibleItems.length);
        const renderItem = (item) => `
            <li>
                <button class="usercard list-action-button" data-user="${escapeHtml(item)}" title="Öffnet die Viewer-Card von ${escapeHtml(item)}" aria-label="Viewer-Card von ${escapeHtml(item)} öffnen">
                    <img src="${buttonViewercardImage}" alt="" aria-hidden="true">
                </button>
                <button class="ignore list-action-button" data-user="${escapeHtml(item)}" title="${escapeHtml(item)} aus Liste entfernen" aria-label="${escapeHtml(item)} aus Liste entfernen">
                    <img src="${buttonRemoveThisOneImage}" alt="" aria-hidden="true">
                </button>
                <button class="unban list-action-button" data-user="${escapeHtml(item)}" title="${escapeHtml(item)} entbannen" aria-label="${escapeHtml(item)} entbannen">
                    <img src="${buttonUnbanThisOneImage}" alt="" aria-hidden="true">
                </button>
                <button class="ban list-action-button" data-user="${escapeHtml(item)}" title="${escapeHtml(item)} bannen" aria-label="${escapeHtml(item)} bannen">
                    <img src="${buttonBanThisOneImage}" alt="" aria-hidden="true">
                </button>
                <span>
                    <a href="https://www.twitch.tv/${encodeURIComponent(item)}/about"
                        title="Twitch-Profil von ${escapeHtml(item)} öffnen" target="_blank" rel="noopener noreferrer">
                        ${escapeHtml(item)}
                    </a>
                </span>
            </li>
        `;
        let inner = '';
        if (visibleItems.length > 0) {
            inner = visibleItems
                .map(renderItem)
                .join('');
            if (hiddenItemCount > 0) {
                inner += `
                    <li class="list-limit-info">
                        ${hiddenItemCount.toLocaleString('de-DE')}
                        weitere Namen sind geladen, werden aber nicht gleichzeitig angezeigt. <br>
                        Verwende „Alle bannen“ für die vollständige Liste.
                    </li>
                `;
            }
        } else if (!isSelectionView) {
            inner = `
            <div id="empty" class="empty">
            <img class="toggleImport" src="https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/Queermodsdach_Banner_1920x960.png"
            title="Start Magic Cleaning Tool" alt="Magic Cleaning Tool starten" style="cursor: pointer;">
            </div>
            `;
        } else {
            inner = `
            <div id="empty" class="empty">
            Listenübersicht geöffnet.
            </div>
            `;
        }
        listElement.innerHTML = `
            <ul>${inner}</ul>
        `;
    }
    // Escaped HTML verhindert die direkte Interpretation von Benutzereingaben.
    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
    // ##### MOD-MENÜ ############################################################
    function sortAndStoreModChannels(channels) {
        const uniqueChannels = [];
        const storedChannels = readStorageList('myModChannels');
        const storedDisplayNames = new Map();
        for (const storedChannel of storedChannels) {
            const displayChannel = String(storedChannel ?? '').trim();
            const normalizedChannel = normalizeUser(displayChannel);
            if (!isValidUsername(normalizedChannel) || storedDisplayNames.has(normalizedChannel) ) {
                continue;
            }
            storedDisplayNames.set(normalizedChannel, displayChannel);
        }
        for (const channel of channels) {
            const displayChannel = String(channel ?? '').trim();
            const normalizedChannel = normalizeUser(displayChannel);
            if (!isValidUsername(normalizedChannel)) {
                continue;
            }
            if (uniqueChannels.some( (storedChannel) => normalizeUser(storedChannel) === normalizedChannel ) ) {
                continue;
            }
            const stableDisplayChannel = storedDisplayNames.get(normalizedChannel) || displayChannel;
            uniqueChannels.push(stableDisplayChannel);
        }
        uniqueChannels.sort(
            (first, second) =>
                first.localeCompare(
                    second,
                    'de',
                    { sensitivity: 'base' }
                )
        );
        const oldValue = JSON.stringify(storedChannels);
        const newValue = JSON.stringify(uniqueChannels);
        if (oldValue !== newValue) {
            writeStorageList('myModChannels', uniqueChannels);
        }
        QMD_modChannelStore = uniqueChannels;
        return uniqueChannels;
    }
    function processStoredModChannels() {
        return readStorageList('myModChannels');
    }
    function getModViewButton() {
        return document.querySelector(
            [
                '[data-test-selector="mod-view-link"]',
                '[data-a-target="mod-view-link"]'
            ].join(', ')
        );
    }
    // Speichert den aktuell moderierten Kanal automatisch.
    function addCurrentModChannel() {
        const modButton = getModViewButton();
        const chatButton = document.querySelector('[data-a-target="chat-send-button"]');
        const isModeratorPage = window.location.pathname .toLowerCase() .includes('/moderator/');
        let currentChannel = null;
        if (modButton) {
            currentChannel = getChannelFromModViewLink();
        }
        // Im Twitch-Mod-View gibt es möglicherweise keinen klassischen Mod-Link.
        if (!currentChannel && isModeratorPage && chatButton ) {
            currentChannel = getChannelFromModeratorUrl();
        }
        if (!currentChannel) {
            return;
        }
        const normalizedCurrentChannel = normalizeUser(currentChannel);
        const storedChannels = processStoredModChannels();
        const existingChannelIndex = storedChannels.findIndex( (storedChannel) => normalizeUser(storedChannel) === normalizedCurrentChannel );
        if (existingChannelIndex === -1) {
            const displayChannel = getDisplayChannelName(normalizedCurrentChannel) || normalizedCurrentChannel;
            storedChannels.push(displayChannel);
            console.log(LOGPREFIX, `${displayChannel} wurde automatisch zu den ModChannels hinzugefügt`);
            const sortedChannels = sortAndStoreModChannels(storedChannels);
            if (typeof window.refreshQMDModMenu === 'function' ) {
                window.refreshQMDModMenu(sortedChannels);
            }
        }
    }
    // Erstellt und verwaltet das Dropdown-Menü mit gespeicherten Mod-Kanälen.
    function modMenu() {
        if (window.__QMD_MOD_MENU_STATE__) {
            window.__QMD_MOD_MENU_STATE__.run();
            return;
        }
        const state = {
            dropdownButton: null,
            dropdownList: null,
            logoContainer: null,
            documentClickHandler: null,
            createAttempts: 0,
            run: null
        };
        window.__QMD_MOD_MENU_STATE__ = state;
        function getHomeLink() {
            return document.querySelector('[data-a-target="home-link"]');
        }
        function hasModeratorTools() {
            return Boolean( getModeratedChannel() );
        }
        function renderDropdownList(channels = null) {
            if (!state.dropdownList) {
                return;
            }
            state.dropdownList.replaceChildren();
            const storedChannels = channels || processStoredModChannels();
            if (storedChannels.length === 0) {
                const listItem = document.createElement('li');
                const linkItem = document.createElement('a');
                linkItem.innerText = 'Bitte lies die Anleitung hier';
                linkItem.href = 'https://github.com/QueerModsDACH/MagicCleaningTool/tree/main/Instructions';
                linkItem.target = '_blank';
                linkItem.rel = 'noopener noreferrer';
                linkItem.title = 'Anleitung lesen';
                listItem.appendChild(linkItem);
                state.dropdownList.appendChild(listItem);
                return;
            }
            storedChannels.forEach((channel) => {
                const listItem = document.createElement('li');
                const linkItem = document.createElement('a');
                linkItem.innerText = channel;
                linkItem.href = `https://twitch.tv/moderator/${encodeURIComponent(channel)}`;
                linkItem.target = '_blank';
                linkItem.rel = 'noopener noreferrer';
                linkItem.title = `Mod-View für den Kanal ${channel}`;
                linkItem.style.display = 'block';
                linkItem.style.padding = '4px 8px';
                linkItem.style.whiteSpace = 'nowrap';
                listItem.appendChild(linkItem);
                state.dropdownList.appendChild(listItem);
            });
        }
        function createDropdownMenu() {
            const referenceButton = getHomeLink();
            // Twitch lädt den Header dynamisch.
            if (!referenceButton || !referenceButton.parentElement ) {
                state.createAttempts += 1;
                return false;
            }
            if (state.dropdownButton && state.dropdownList && document.contains(state.dropdownButton) ) {
                applyModMenuVisibility();
                return true;
            }
            const logoContainer = referenceButton.parentElement;
            logoContainer.style.position = 'relative';
            logoContainer.style.display = 'flex';
            logoContainer.style.alignItems = 'center';
            const dropdownButton = document.createElement('button');
            dropdownButton.id = 'modMenu';
            dropdownButton.type = 'button';
            dropdownButton.title = 'Mod-Kanäle';
            dropdownButton.setAttribute('aria-label', 'Mod-Kanäle öffnen');
            dropdownButton.innerHTML = `
                <img src="https://raw.githubusercontent.com/QueerModsDACH/MagicCleaningTool/main/pix/modmenu_axt.png" width="25" height="25" alt="Mod-Kanäle" >
            `;
            dropdownButton.style.cssText = `
                width: 25px; height: 25px; padding: 0; margin-left: 8px; margin-top: 12px; display: inline-flex;
                align-items: center; justify-content: center; border: none; color: #9146FF; background-color: transparent; cursor: pointer;
            `;
            const dropdownList = document.createElement('ul');
            dropdownList.style.cssText = `
                display: none; position: absolute; top: 38px; left: 38px; z-index: 99999999;
                min-width: 180px; max-height: 70vh; overflow-y: auto; margin: 0; padding: 8px;
                list-style: none; background-color: #000; border: 1px solid #9146FF; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            `;
            dropdownButton.addEventListener(
                'click',
                (event) => {
                    event.stopPropagation();
                    if (!isModMenuVisible) {
                        return;
                    }
                    dropdownList.style.display = dropdownList.style.display === 'none' ? 'block' : 'none';
                }
            );
            dropdownList.addEventListener(
                'click',
                (event) => {
                    const selectedLink = event.target.closest('a');
                    if (selectedLink) {
                        dropdownList.style.display = 'none';
                    }
                }
            );
            if (!state.documentClickHandler) {
                state.documentClickHandler = (event) => {
                    const clickedInsideMenu = (state.logoContainer && state.logoContainer.contains( event.target )) ||
                        (state.dropdownButton && state.dropdownButton.contains( event.target )) ||
                        (state.dropdownList && state.dropdownList.contains( event.target ));
                    if (!clickedInsideMenu && state.dropdownList ) {
                        state.dropdownList.style.display = 'none';
                    }
                };
                document.addEventListener('click', state.documentClickHandler, true);
            }
            state.dropdownButton = dropdownButton;
            state.dropdownList = dropdownList;
            state.logoContainer = logoContainer;
            renderDropdownList();
            applyModMenuVisibility();
            window.refreshQMDModMenu = (
                channels = null
            ) => {
                renderDropdownList(channels);
                applyModMenuVisibility();
            };
            return true;
        }
        function appendModMenuButton() {
            const menuCreated = createDropdownMenu();
            if (!menuCreated) {
                return;
            }
            const modToolsAvailable = hasModeratorTools();
            // Auf nicht moderierten Seiten werden Button und Liste entfernt.
            if (!modToolsAvailable) {
                if (state.dropdownButton && state.dropdownButton.isConnected) {
                    state.dropdownButton.remove();
                }
                if (state.dropdownList && state.dropdownList.isConnected) {
                    state.dropdownList.remove();
                }
                return;
            }
            // Der aktuelle Mod-Kanal wird vor dem Rendern gespeichert.
            addCurrentModChannel();
            const twitchLogo = getHomeLink();
            if (!twitchLogo || !twitchLogo.parentElement) {
                return;
            }
            const logoContainer = twitchLogo.parentElement;
            state.logoContainer = logoContainer;
            logoContainer.style.position = 'relative';
            logoContainer.style.display = 'flex';
            logoContainer.style.alignItems = 'center';
            // Button direkt neben dem Twitch-Logo einfügen.
            if (!logoContainer.contains( state.dropdownButton ) ) {
                if (twitchLogo.nextSibling) {
                    logoContainer.insertBefore(
                        state.dropdownButton,
                        twitchLogo.nextSibling
                    );
                } else {
                    logoContainer.appendChild(
                        state.dropdownButton
                    );
                }
            }
            // Dropdown-Liste im gleichen Header-Container platzieren.
            if (!logoContainer.contains(state.dropdownList) ) {
                logoContainer.appendChild(
                    state.dropdownList
                );
            }
            renderDropdownList();
            applyModMenuVisibility();
        }
        state.run = appendModMenuButton;
        // CSS für die Animation nur einmal hinzufügen.
        if (!document.getElementById('mod-menu-style')) {
            const style = document.createElement('style');
            style.id = 'mod-menu-style';
            style.textContent = `
                @keyframes qmdModMenuPulse { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } }
                #modMenu { animation: qmdModMenuPulse 2s infinite; }
            `;
            document.head.appendChild(style);
        }
        // Sofortiger erster Durchlauf.
        state.run();
    }
    // ##### AKTIVIERUNGSBUTTON IM TWITCH-MENÜ ###################################
    function appendActivatorBtn() {
        const moderatedChannel = getModeratedChannel();
        // Ohne nachweisbaren Moderationskontext wird der Button nicht angezeigt.
        if (!moderatedChannel) {
            if (enabled) {
                console.log(LOGPREFIX, 'Moderationskontext nicht mehr vorhanden. Tool wird ausgeblendet.');
                enabled = false;
                hide();
            }
            return;
        }
        const modBtn = document.querySelector( '[data-test-selector="mod-view-link"], [data-a-target="mod-view-link"]' );
        let anchorElement = modBtn;
        // Im Twitch-Mod-View gibt es möglicherweise keinen klassischen Mod-Link.
        if (!anchorElement) {
            anchorElement = document.querySelector('[data-a-target="chat-send-button"]');
        }
        if (!anchorElement) {
            return;
        }
        const twitchBar = anchorElement.parentElement;
        if (!twitchBar) {
            return;
        }
        if (!twitchBar.contains(activateBtn)) {
            console.log(
                LOGPREFIX,
                `Moderationswerkzeuge für ${moderatedChannel} erkannt.`
            );
            twitchBar.insertBefore(activateBtn, anchorElement);
        }
        appendToolToDocument();
        makeToolDraggable();
    }
    let lastKnownChannel = getModeratedChannel();
    // Reagiert auf Änderungen des aktuellen Moderationskanals.
    function refreshActiveChannel() {
        const detectedChannel = getModeratedChannel();
        if (detectedChannel === lastKnownChannel) {
            return;
        }
        console.log(LOGPREFIX, `Moderationskontext geändert: ${lastKnownChannel || '(kein Kanal)'} → ${detectedChannel || '(kein moderierbarer Kanal)'}`);
        lastKnownChannel = detectedChannel;
        lastBulkActionResult = null;
        if (activeBulkAction && detectedChannel !== activeBulkAction.channel ) {
            cancelActiveBulkAction('Kanalwechsel');
        }
        activeChannel = detectedChannel;
        activeChannelDisplay = getDisplayChannelName();
        updateChannelInfo();
        restoreListStatuses();
        queueList.clear();
        queueListSources.clear();
        ignoredList.clear();
        bannedList.clear();
        activeListAction = null;
        activeListInfo = null;
        resetActionDurationEstimate();
        QMD_bannedUsersStore = [];
        QMD_unbannedUsersStore = [];
        QMD_bannedUsersSet = new Set();
        QMD_unbannedUsersSet = new Set();
        if (activeChannel) {
            QMD_bannedUsersStore = normalizeUserList(readStorageValue(`${activeChannel}_banlist`, []) );
            QMD_unbannedUsersStore = normalizeUserList(readStorageValue(`${activeChannel}_unbanlist`, []) );
            QMD_bannedUsersSet = new Set(QMD_bannedUsersStore);
            QMD_unbannedUsersSet = new Set(QMD_unbannedUsersStore);
        } else {
            // Beim Verlassen des Mod-Kontexts darf das Tool nichts anzeigen und keine Aktionen mehr ausführen.
            hide();
        }
        updateListStatus();
        renderList();
        updateBulkActionControls();
        runPendingAutomaticQuickCheck();
        waitForStorageReady()
            .then(() => {
                if (activeChannel !== detectedChannel) {
                    return;
                }
                QMD_bannedUsersStore = normalizeUserList(readStorageValue(`${activeChannel}_banlist`, []) );
                QMD_bannedUsersSet = new Set(QMD_bannedUsersStore);
                QMD_unbannedUsersStore = normalizeUserList(readStorageValue(`${activeChannel}_unbanlist`, []) );
                QMD_unbannedUsersSet = new Set(QMD_unbannedUsersStore);
                restoreListStatuses();
                renderList();
            })
        .catch((error) => {
            console.error(LOGPREFIX,'Kanalstatus konnte nach IndexedDB-Initialisierung nicht geladen werden:', error);
        });
    }
    // ##### STARTUP UND DAUERHAFTE TWITCH-PRÜFUNG ###############################
    // Twitch rendert Header und Mod-Ansicht dynamisch. Deshalb werden die relevanten Elemente dauerhaft geprüft.
    const twitchWatchdogTimer = window.setInterval(
        () => {
            try {
                refreshActiveChannel();
                appendActivatorBtn();
                modMenu();
                runPendingAutomaticQuickCheck();
            } catch (error) {
                console.error(LOGPREFIX, 'Fehler im Twitch-Watchdog:', error);
            }
        },
        1000
    );
    // Initiale Anzeige der Benutzerliste.
    renderList();
    // Initiales Bild des Mod-Menü-Umschalters.
    updateModMenuToggleImage();
    // Initiale Anzeige des Quick-Check-Automatikschalters.
    updateQuickCheckAutoToggle();
    // Initiale Anzeige des Checkpoint-Automatikschalters.
    updateCheckpointAutoToggle();
})();
