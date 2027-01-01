import React, { useCallback } from 'react';
import { makeStyles } from 'tss-react/mui';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';

import { DragIndicator as DragIndicator } from '@mui/icons-material'
import { PlayArrow as PlayArrowIcon } from '@mui/icons-material'
import { Pause as PauseIcon } from '@mui/icons-material'
import IconButton from '@mui/material/IconButton';
import { Folder as FolderIcon } from '@mui/icons-material'
import { Delete as DeleteIcon } from '@mui/icons-material'

import { Track, Group, getDefaultCodec } from '../services/interfaces/netmd';
import { formatTimeFromSeconds, secondsToHumanReadable } from '../utils';

import serviceRegistry from '../services/registry';
import HiMdLogo from '../images/himd-logo.png';
import Digit0 from '../images/digits/0.png';
import Digit1 from '../images/digits/1.png';
import Digit2 from '../images/digits/2.png';
import Digit3 from '../images/digits/3.png';
import Digit4 from '../images/digits/4.png';
import Digit5 from '../images/digits/5.png';
import Digit6 from '../images/digits/6.png';
import Digit7 from '../images/digits/7.png';
import Digit8 from '../images/digits/8.png';
import Digit9 from '../images/digits/9.png';
const DIGITS: Record<string, string> = { '0': Digit0, '1': Digit1, '2': Digit2, '3': Digit3, '4': Digit4, '5': Digit5, '6': Digit6, '7': Digit7, '8': Digit8, '9': Digit9 };
import { alpha, lighten } from '@mui/material';
import { useDeviceCapabilities } from '../frontend-utils';
import { DraggableProvided } from '@hello-pangea/dnd';

const useStyles = makeStyles<
    void,
    'indexCell' | 'titleCell' | 'playButtonInTrackList' | 'trackIndex' | 'deleteGroupButton' | 'groupFolderIcon'
>()((theme, _params, classes) => ({
    currentTrackRow: {
        color: theme.palette.primary.main,
        '& > td': {
            color: 'inherit',
        },
    },
    inGroupTrackRow: {
        [`& > .${classes.indexCell}`]: {
            transform: `translateX(${theme.spacing(3)})`,
        },
        [`& > .${classes.titleCell}`]: {
            transform: `translateX(${theme.spacing(3)})`,
        },
    },
    playButtonInTrackList: {
        display: 'none',
    },
    trackRow: {
        userSelect: 'none',
        '&:hover': {
            [`& .${classes.playButtonInTrackList}`]: {
                display: 'inline-flex',
            },
            [`& .${classes.trackIndex}`]: {
                display: 'none',
            },
        },
    },
    controlButtonInTrackCommon: {
        width: theme.spacing(2),
        height: theme.spacing(2),
        verticalAlign: 'middle',
        marginLeft: theme.spacing(-0.5),
    },
    formatBadge: {
        color: 'white',
        minHeight: theme.spacing(2.5),
        zIndex: 1,
        flexWrap: 'wrap',
        fontSize: '0.75rem',
        minWidth: theme.spacing(2.5),
        boxSizing: 'border-box',
        alignItems: 'center',
        fontWeight: 500,
        alignContent: 'center',
        borderRadius: '30%',
        flexDirection: 'column',
        lineHeight: 1.15,
        justifyContent: 'center',
        backgroundColor: theme.palette.primary.main,
        position: 'static',
        display: 'inline-flex',
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '2px 4px',
        verticalAlign: 'middle',
        width: theme.spacing(4.5),
        marginRight: theme.spacing(0.5),
    },
    channelBadge: {
        position: 'static',
        display: 'inline-flex',
        padding: '2px 4px',
        verticalAlign: 'middle',
        userSelect: 'none',
        marginRight: theme.spacing(0.5),
        color: theme.palette.text.secondary,
    },
    durationCell: {
        whiteSpace: 'nowrap',
    },
    durationCellSecondary: {
        whiteSpace: 'nowrap',
        color: theme.palette.text.secondary,
    },
    durationCellTime: {
        verticalAlign: 'middle',
    },
    titleCell: {
        overflow: 'hidden',
        maxWidth: '40ch',
        textOverflow: 'ellipsis',
        // whiteSpace: 'nowrap',
    },
    deleteGroupButton: {
        display: 'none',
    },
    indexCell: {
        whiteSpace: 'nowrap',
        paddingRight: 0,
        width: theme.spacing(4),
    },
    trackIndex: {
        display: 'inline-block',
        height: '16px',
        width: '16px',
    },
    dragHandle: {
        width: 20,
        padding: `${theme.spacing(0.5)} 0 0 0`,
    },
    dragHandleEmpty: {
        width: 20,
        padding: `${theme.spacing(0.5)} 0 0 0`,
    },
    groupFolderIcon: {},
    groupHeadRow: {
        userSelect: 'none',
        '&:hover': {
            [`& .${classes.deleteGroupButton}`]: {
                display: 'inline-flex',
            },
            [`& .${classes.groupFolderIcon}`]: {
                display: 'none',
            },
        },
    },
    rowClass: {
        '&.Mui-selected':
            theme.palette.mode === 'light'
                ? {
                      backgroundColor: lighten(theme.palette.secondary.main, 0.85),
                      '&:hover': {
                          backgroundColor: lighten(theme.palette.secondary.main, 0.85),
                      },
                  }
                : {
                      backgroundColor: alpha(theme.palette.secondary.main, 0.16),
                      '&:hover': {
                          backgroundColor: alpha(theme.palette.secondary.main, 0.16),
                      },
                  },
        '&:hover': {
            backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05))',
        },
    },
    mockRow: {
        '& *': {
            margin: '0px !important',
            lineHeight: '0px',
            padding: '0px !important',
        },
        borderSpacing: '0px',
        visibility: 'collapse',
    },
}));

interface TrackRowProps {
    track: Track;
    inGroup: boolean;
    isSelected: boolean;
    trackStatus: 'playing' | 'paused' | 'none';
    isHimdTrack: boolean;
    draggableProvided: DraggableProvided;
    onSelect: (event: React.MouseEvent, trackIdx: number) => void;
    onRename: (event: React.MouseEvent, trackIdx: number) => void;
    onTogglePlayPause: (event: React.MouseEvent, trackIdx: number) => void;
    onOpenContextMenu: (event: React.MouseEvent) => void;
}

export function MockTrackRow({ isHimdTrack }: { isHimdTrack: boolean }) {
    const { classes, cx } = useStyles();
    return (
        <TableRow hover color="inherit" className={classes.mockRow} style={{ maxHeight: '0px !important', height: '0px !important' }}>
            <TableCell className={classes.dragHandle} onClick={(event) => event.stopPropagation()}></TableCell>
            <TableCell className={classes.indexCell}></TableCell>
            <TableCell className={classes.titleCell} title={''}></TableCell>
            {isHimdTrack && (
                <>
                    <TableCell className={classes.titleCell} title={''}></TableCell>
                    <TableCell className={classes.titleCell} title={''}></TableCell>
                </>
            )}
            <TableCell align="right" className={classes.durationCell}></TableCell>
        </TableRow>
    );
}

export function TrackRow({
    track,
    inGroup,
    isSelected,
    draggableProvided,
    trackStatus,
    isHimdTrack,
    onSelect,
    onRename,
    onTogglePlayPause,
    onOpenContextMenu,
}: TrackRowProps) {
    const minidiscSpec = serviceRegistry.netmdSpec;
    const formatInfo = minidiscSpec!.availableFormats.find(
        (e) =>
            e.codec === track.encoding.codec &&
            e.availableBitrates.some((b) => Math.abs(b - track.encoding.bitrate) <= 1)
    )!;
    const { classes, cx } = useStyles();

    const deviceCapabilities = useDeviceCapabilities();

    const handleRename = useCallback(
        (event: React.MouseEvent) => deviceCapabilities.metadataEdit && onRename(event, track.index),
        [deviceCapabilities.metadataEdit, onRename, track.index]
    );
    const handleSelect = useCallback((event: React.MouseEvent) => onSelect(event, track.index), [track.index, onSelect]);

    const handlePlayPause: React.MouseEventHandler = useCallback(
        (event) => {
            event.stopPropagation();
            onTogglePlayPause(event, track.index);
        },
        [track.index, onTogglePlayPause]
    );
    const handleDoubleClickOnPlayButton: React.MouseEventHandler = useCallback((event) => event.stopPropagation(), []);
    const isPlayingOrPaused = trackStatus === 'playing' || trackStatus === 'paused';

    return (
        <TableRow
            {...draggableProvided.draggableProps}
            ref={draggableProvided.innerRef}
            hover
            selected={isSelected}
            onDoubleClick={handleRename}
            onClick={handleSelect}
            onContextMenu={onOpenContextMenu}
            color="inherit"
            className={cx({
                [classes.rowClass]: true,
                [classes.trackRow]: deviceCapabilities.playbackControl,
                [classes.inGroupTrackRow]: inGroup,
                [classes.currentTrackRow]: isPlayingOrPaused,
            })}
        >
            <TableCell className={classes.dragHandle} {...draggableProvided.dragHandleProps} onClick={(event) => event.stopPropagation()}>
                <DragIndicator fontSize="small" color="disabled" />
            </TableCell>
            <TableCell className={classes.indexCell}>
                <span className={classes.trackIndex}>{track.index + 1}</span>
                <IconButton
                    aria-label="play/pause"
                    classes={{ root: cx(classes.controlButtonInTrackCommon, classes.playButtonInTrackList) }}
                    size="small"
                    onClick={handlePlayPause}
                    onDoubleClick={handleDoubleClickOnPlayButton}
                >
                    {trackStatus === 'paused' || trackStatus === 'none' ? (
                        <PlayArrowIcon fontSize="inherit" />
                    ) : (
                        <PauseIcon fontSize="inherit" />
                    )}
                </IconButton>
            </TableCell>
            <TableCell className={classes.titleCell} title={track.title ?? ''}>
                {track.fullWidthTitle ? `${track.fullWidthTitle} / ` : ``}
                {track.title || `No Title`}
            </TableCell>
            {isHimdTrack && (
                <>
                    <TableCell className={classes.titleCell} title={track.album ?? ''}>
                        {track.album || `No Album`}
                    </TableCell>
                    <TableCell className={classes.titleCell} title={track.artist ?? ''}>
                        {track.artist || `No Artist`}
                    </TableCell>
                </>
            )}
            <TableCell align="right" className={classes.durationCell}>
                {track.channel === 1 && <span className={classes.channelBadge}>MONO</span>}
                {((!formatInfo) || formatInfo.availableBitrates.length > 1) ? (
                    <Tooltip title={`${track.encoding.bitrate!} kbps`}>
                        <span className={classes.formatBadge} style={{ width: '54px', height: '43px', borderRadius: '12px' }}>{track.encoding.codec === 'A3+' ? <img src={HiMdLogo} alt="Hi-MD" style={{ width: '42px', display: 'block', marginBottom: '2px' }} /> : <span>{track.encoding.codec}</span>}<span style={{ display: 'flex', gap: '1px' }}>{String(formatInfo ? formatInfo.availableBitrates.reduce((a, b) => Math.abs(b - track.encoding.bitrate) < Math.abs(a - track.encoding.bitrate) ? b : a) : track.encoding.bitrate).split('').map((d, i) => <img key={i} src={DIGITS[d]} alt={d} style={{ height: '18px', display: 'block' }} />)}</span></span>
                    </Tooltip>
                ) : (
                    <span className={classes.formatBadge}>
                        {formatInfo.displayBadgeFriendlyName ?? formatInfo.userFriendlyName ?? formatInfo.codec}
                    </span>
                )}
                <span className={classes.durationCellTime}>{formatTimeFromSeconds(track.duration)}</span>
            </TableCell>
        </TableRow>
    );
}

interface GroupRowProps {
    group: Group;
    usesHimdTracks?: boolean;
    onRename: (event: React.MouseEvent, groupIdx: number) => void;
    onDelete: (event: React.MouseEvent, groupIdx: number) => void;
    onSelect: (event: React.MouseEvent, groupIdx: number) => void;
    isSelected: boolean;
}

export function GroupRow({ group, usesHimdTracks, onRename, onDelete, onSelect, isSelected }: GroupRowProps) {
    const { classes, cx } = useStyles();

    const deviceCapabilities = useDeviceCapabilities();

    const handleDelete = useCallback(
        (event: React.MouseEvent) => deviceCapabilities.metadataEdit && onDelete(event, group.index),
        [deviceCapabilities.metadataEdit, onDelete, group.index]
    );
    const handleRename = useCallback(
        (event: React.MouseEvent) => deviceCapabilities.metadataEdit && onRename(event, group.index),
        [deviceCapabilities.metadataEdit, onRename, group.index]
    );
    const handleSelect = useCallback((event: React.MouseEvent) => onSelect(event, group.index), [onSelect, group]);
    return (
        <TableRow
            hover
            selected={isSelected}
            className={cx({ [classes.groupHeadRow]: deviceCapabilities.metadataEdit, [classes.rowClass]: true })}
            onDoubleClick={handleRename}
            onClick={handleSelect}
        >
            <TableCell className={classes.dragHandleEmpty}></TableCell>
            <TableCell className={classes.indexCell}>
                <FolderIcon className={cx(classes.controlButtonInTrackCommon, classes.groupFolderIcon)} fontSize="inherit" />
                <IconButton
                    aria-label="delete"
                    className={cx(classes.controlButtonInTrackCommon, classes.deleteGroupButton)}
                    size="small"
                    onClick={handleDelete}
                >
                    <DeleteIcon fontSize="inherit" />
                </IconButton>
            </TableCell>
            <TableCell className={classes.titleCell} title={group.title!}>
                {group.fullWidthTitle ? `${group.fullWidthTitle} / ` : ``}
                {group.title || `No Name`}
            </TableCell>
            {usesHimdTracks && (
                <>
                    <TableCell />
                    <TableCell />
                </>
            )}
            <TableCell align="right" className={classes.durationCellSecondary}>
                <span className={classes.durationCellTime}>
                    {formatTimeFromSeconds(group.tracks.map((n) => n.duration).reduce((a, b) => a + b))}
                </span>
            </TableCell>
        </TableRow>
    );
}

export function LeftInNondefaultCodecs(timeLeft: number) {
    const minidiscSpec = serviceRegistry.netmdSpec;
    if (!minidiscSpec) {
        return <></>;
    }
    return (
        <React.Fragment>
            {minidiscSpec.availableFormats.map((e, i) =>
                e.codec === getDefaultCodec(minidiscSpec).codec ? null : (
                    <React.Fragment key={`total-${e.codec}-${i}`}>
                        <span>{`${secondsToHumanReadable(
                            minidiscSpec.translateDefaultMeasuringModeTo(
                                {
                                    codec: e.codec,
                                    bitrate: e.defaultBitrate,
                                },
                                timeLeft
                            )
                        )} in ${e.userFriendlyName ?? e.codec} Mode`}</span>
                        <br />
                    </React.Fragment>
                )
            )}
        </React.Fragment>
    );
}
