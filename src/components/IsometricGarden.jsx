import { useEffect, useId, useState } from 'react'
import { PLANTS, calculateProgress, getGrowthStage } from '../bloom.js'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { GARDEN_SLOTS, getTaskFlowerLocalPosition } from './gardenLayout.js'
import './IsometricGarden.css'

function GardenPlatform({ ids }) {
  return (
    <>
      <defs>
        <linearGradient id={ids.grass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8d6b7" />
          <stop offset="0.48" stopColor="#aec39d" />
          <stop offset="1" stopColor="#8faa82" />
        </linearGradient>
        <linearGradient id={ids.leftSoil} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#a88c69" />
          <stop offset="1" stopColor="#80664d" />
        </linearGradient>
        <linearGradient id={ids.rightSoil} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#917457" />
          <stop offset="1" stopColor="#6d5643" />
        </linearGradient>
        <linearGradient id={ids.water} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c3ddd2" />
          <stop offset="1" stopColor="#8dbbad" />
        </linearGradient>
        <filter id={ids.platformShadow} x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id={ids.softShadow} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <clipPath id={ids.surfaceClip}>
          <path d="M600 94 1080 352 600 610 120 352Z" />
        </clipPath>
      </defs>

      <ellipse
        cx="600"
        cy="654"
        rx="458"
        ry="64"
        fill="rgba(55, 67, 53, 0.2)"
        filter={`url(#${ids.platformShadow})`}
      />

      <path d="M120 352 600 610 600 686 120 427Z" fill={`url(#${ids.leftSoil})`} />
      <path d="M600 610 1080 352 1080 427 600 686Z" fill={`url(#${ids.rightSoil})`} />

      <g opacity="0.42">
        <path d="M145 374 600 618 600 635 145 391Z" fill="#d0b790" />
        <path d="M600 618 1055 374 1055 392 600 635Z" fill="#b0926c" />
      </g>

      <g fill="#604d3d" opacity="0.2">
        <ellipse cx="204" cy="434" rx="19" ry="9" transform="rotate(28 204 434)" />
        <ellipse cx="286" cy="482" rx="14" ry="7" transform="rotate(28 286 482)" />
        <ellipse cx="443" cy="566" rx="21" ry="9" transform="rotate(28 443 566)" />
        <ellipse cx="743" cy="568" rx="18" ry="8" transform="rotate(-28 743 568)" />
        <ellipse cx="916" cy="472" rx="16" ry="8" transform="rotate(-28 916 472)" />
        <ellipse cx="1000" cy="421" rx="20" ry="8" transform="rotate(-28 1000 421)" />
      </g>

      <path d="M600 94 1080 352 600 610 120 352Z" fill={`url(#${ids.grass})`} />
      <path
        d="M600 94 1080 352 600 610 120 352Z"
        fill="none"
        stroke="#dce5d1"
        strokeWidth="5"
        opacity="0.72"
      />

      <g clipPath={`url(#${ids.surfaceClip})`}>
        <path
          d="M94 340c60-12 104 1 137 32 32 31 54 30 90 23 21-4 39 4 48 19-27 28-70 44-117 39-64-7-115-40-158-75Z"
          fill={`url(#${ids.water})`}
          opacity="0.9"
        />
        <path
          d="M104 354c56-5 89 8 120 34 26 22 54 28 90 19"
          fill="none"
          stroke="#d9ebe3"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M622 112c20 39 47 62 84 80 51 26 80 46 91 73"
          fill="none"
          stroke="#d8d1ba"
          strokeWidth="38"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M622 112c20 39 47 62 84 80 51 26 80 46 91 73"
          fill="none"
          stroke="#eee8d8"
          strokeWidth="25"
          strokeLinecap="round"
          opacity="0.62"
        />

        <g fill="#7f9873" opacity="0.72">
          <path d="M282 270c-18-13-25-29-19-46 12 14 18 28 19 46Zm5 1c4-19 14-31 30-38-6 18-16 31-30 38Z" />
          <path d="M942 326c-16-11-22-24-17-39 11 11 16 24 17 39Zm5 0c4-16 13-27 27-33-5 16-14 27-27 33Z" />
          <path d="M517 183c-12-9-17-19-13-31 8 9 12 19 13 31Zm4 0c3-13 10-21 21-26-4 13-11 22-21 26Z" />
          <path d="M706 486c-14-10-20-22-15-35 9 10 14 22 15 35Zm4 0c4-15 11-24 24-30-5 14-13 24-24 30Z" />
        </g>

        <g fill="#ddd5c6">
          <ellipse cx="932" cy="292" rx="34" ry="17" transform="rotate(-13 932 292)" />
          <ellipse cx="971" cy="307" rx="22" ry="12" transform="rotate(15 971 307)" />
          <ellipse cx="906" cy="314" rx="18" ry="10" transform="rotate(9 906 314)" />
        </g>
        <g fill="#f6f1e4" opacity="0.62">
          <ellipse cx="925" cy="286" rx="21" ry="7" transform="rotate(-13 925 286)" />
          <ellipse cx="968" cy="303" rx="12" ry="4" transform="rotate(15 968 303)" />
        </g>

        <g fill="#6f8968" opacity="0.35">
          <ellipse cx="522" cy="540" rx="54" ry="15" />
          <ellipse cx="845" cy="420" rx="42" ry="12" />
          <ellipse cx="362" cy="342" rx="38" ry="11" />
        </g>
      </g>
    </>
  )
}

function SeedStage({ uid }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-seed`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a27c5d" />
          <stop offset="1" stopColor="#604a3b" />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="1" rx="49" ry="14" fill="#40513f" opacity="0.16" />
      <ellipse cx="0" cy="-4" rx="34" ry="11" fill="#9b7d60" opacity="0.5" />
      <path
        d="M-19-18c12-17 32-17 42-2 3 15-8 28-25 29-15-2-23-13-17-27Z"
        fill={`url(#${uid}-seed)`}
      />
      <path d="M-8-13c8-6 17-7 24-3" fill="none" stroke="#c7a383" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      <path d="M3-20c2-12 8-20 19-26" fill="none" stroke="#6e8967" strokeWidth="4" strokeLinecap="round" />
      <path d="M20-46c8-2 14 0 18 6-8 5-15 5-21 0" fill="#93aa86" />
    </g>
  )
}

function SproutStage({ uid }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-sprout-stem`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#49634d" />
          <stop offset="0.55" stopColor="#789574" />
          <stop offset="1" stopColor="#a8bb99" />
        </linearGradient>
        <linearGradient id={`${uid}-sprout-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9bd95" />
          <stop offset="1" stopColor="#587356" />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="2" rx="55" ry="15" fill="#40513f" opacity="0.16" />
      <ellipse cx="0" cy="-3" rx="35" ry="10" fill="#96795d" opacity="0.42" />
      <path d="M1-8C-4-39 1-72 0-103" fill="none" stroke={`url(#${uid}-sprout-stem)`} strokeWidth="8" strokeLinecap="round" />
      <path d="M0-65c-34 1-51-14-53-39 27-3 48 10 58 32-2 3-3 5-5 7Z" fill={`url(#${uid}-sprout-leaf)`} />
      <path d="M1-80c27-1 44-14 50-36-24-5-44 5-53 27 1 3 2 6 3 9Z" fill="#789574" />
      <path d="M-45-98c16 7 28 15 40 28" fill="none" stroke="#526b52" strokeWidth="2" opacity="0.45" />
      <path d="M42-110c-14 8-26 17-39 30" fill="none" stroke="#526b52" strokeWidth="2" opacity="0.4" />
    </g>
  )
}

function BudStage({ uid, plant }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-bud`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={plant.lightColor} />
          <stop offset="0.55" stopColor={plant.color} />
          <stop offset="1" stopColor="#7f5c63" />
        </linearGradient>
        <linearGradient id={`${uid}-bud-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9db18f" />
          <stop offset="1" stopColor="#4f6b50" />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="2" rx="63" ry="16" fill="#40513f" opacity="0.17" />
      <path d="M0-5C-8-59 6-111 0-166" fill="none" stroke="#587356" strokeWidth="9" strokeLinecap="round" />
      <path d="M-2-63c-42-2-63-23-61-53 34 0 58 17 67 45-2 3-4 6-6 8Z" fill={`url(#${uid}-bud-leaf)`} />
      <path d="M3-90c35-5 58-24 65-53-34-4-59 12-68 44 1 3 2 6 3 9Z" fill="#708d69" />
      <path d="M0-134c-28-4-43-18-43-39 24 0 42 11 48 31-2 3-3 5-5 8Z" fill="#89a07e" />
      <path
        d="M-35-177c1-34 17-57 36-57 21 0 36 23 37 57-10 24-23 34-38 34-16 0-28-11-35-34Z"
        fill={`url(#${uid}-bud)`}
      />
      <path d="M-34-174c9 12 19 18 34 18 16 0 27-6 37-19" fill="none" stroke="#526f52" strokeWidth="8" strokeLinecap="round" />
      <path d="M-13-221c6-5 13-7 20-5" fill="none" stroke="#f0cdd0" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
    </g>
  )
}

function PeonyBloom({ uid }) {
  const backAngles = [-82, -55, -26, 4, 34, 64, 95, 124, 153, 182, 211, 240]
  const middleAngles = [-68, -34, 0, 37, 74, 111, 148, 185, 222, 259]
  const innerAngles = [-54, -8, 40, 88, 136, 184, 232]

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-stem`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#405a45" />
          <stop offset="0.52" stopColor="#658162" />
          <stop offset="1" stopColor="#9bb08d" />
        </linearGradient>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a7ba96" />
          <stop offset="0.52" stopColor="#718d69" />
          <stop offset="1" stopColor="#435f48" />
        </linearGradient>
        <radialGradient id={`${uid}-petal-back`} cx="38%" cy="28%" r="78%">
          <stop offset="0" stopColor="#e8c4c3" />
          <stop offset="0.58" stopColor="#c99599" />
          <stop offset="1" stopColor="#9f6974" />
        </radialGradient>
        <radialGradient id={`${uid}-petal-mid`} cx="42%" cy="23%" r="76%">
          <stop offset="0" stopColor="#f1d3d0" />
          <stop offset="0.58" stopColor="#d7a3a6" />
          <stop offset="1" stopColor="#af747d" />
        </radialGradient>
        <radialGradient id={`${uid}-petal-light`} cx="40%" cy="20%" r="80%">
          <stop offset="0" stopColor="#f6dfda" />
          <stop offset="0.62" stopColor="#dfb2b1" />
          <stop offset="1" stopColor="#bd838b" />
        </radialGradient>
        <filter id={`${uid}-peony-shadow`} x="-35%" y="-35%" width="170%" height="185%">
          <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#714b53" floodOpacity="0.24" />
        </filter>
      </defs>

      <ellipse cx="0" cy="3" rx="78" ry="19" fill="#40513f" opacity="0.18" />
      <ellipse cx="0" cy="-1" rx="43" ry="12" fill="#8d7157" opacity="0.36" />

      <path d="M-4-7C-16-68 8-131 0-199" fill="none" stroke={`url(#${uid}-stem)`} strokeWidth="11" strokeLinecap="round" />
      <path d="M-3-64C-29-93-47-117-66-146" fill="none" stroke="#587356" strokeWidth="7" strokeLinecap="round" />
      <path d="M1-92C29-116 43-137 55-162" fill="none" stroke="#587356" strokeWidth="7" strokeLinecap="round" />

      <path d="M-8-67c-43 8-73-4-88-34 35-12 70-1 91 24 1 4 0 7-3 10Z" fill={`url(#${uid}-leaf)`} />
      <path d="M1-83c43 2 70-14 82-44-37-8-67 5-85 32 0 5 1 9 3 12Z" fill="#718d69" />
      <path d="M-35-121c-35-3-56-19-62-45 31-5 57 8 69 31 0 5-3 10-7 14Z" fill="#809a76" />
      <path d="M31-128c32-2 52-17 58-41-28-5-52 6-65 27 0 5 3 10 7 14Z" fill="#91a885" />
      <path d="M-87-99c34 2 57 10 79 29" fill="none" stroke="#4c664d" strokeWidth="2.5" opacity="0.38" />
      <path d="M73-122c-27 7-48 18-70 38" fill="none" stroke="#4c664d" strokeWidth="2.5" opacity="0.34" />

      <g transform="translate(0 -198)" filter={`url(#${uid}-peony-shadow)`}>
        {backAngles.map((angle, index) => (
          <path
            key={`back-${angle}`}
            d="M0 19C-30 13-39-12-23-39-11-58 13-60 27-39 40-14 29 12 0 19Z"
            fill={`url(#${uid}-petal-back)`}
            transform={`rotate(${angle}) translate(0 -43) scale(${index % 3 === 0 ? 1.08 : 1})`}
          />
        ))}
        <ellipse cx="0" cy="0" rx="67" ry="61" fill="#b97d85" opacity="0.8" />
        {middleAngles.map((angle, index) => (
          <path
            key={`middle-${angle}`}
            d="M0 15C-23 10-30-11-18-31-9-47 10-50 21-32 31-12 23 10 0 15Z"
            fill={`url(#${uid}-petal-mid)`}
            transform={`rotate(${angle}) translate(0 -29) scale(${index % 2 ? 0.98 : 1.08})`}
          />
        ))}
        {innerAngles.map((angle) => (
          <path
            key={`inner-${angle}`}
            d="M0 11C-16 8-21-7-13-22-6-34 8-36 15-23 22-8 16 7 0 11Z"
            fill={`url(#${uid}-petal-light)`}
            transform={`rotate(${angle}) translate(0 -17)`}
          />
        ))}
        <path d="M-25 7c10-23 20-34 28-34 11 1 21 13 29 35-19 17-39 18-57-1Z" fill="#e5b8b7" />
        <path d="M-13 5C-8-10 0-18 7-18c8 1 13 9 16 23-12 11-24 11-36 0Z" fill="#f0d0ca" />
        <g fill="#d8b573" opacity="0.78">
          <circle cx="-7" cy="0" r="3" />
          <circle cx="3" cy="-4" r="3" />
          <circle cx="10" cy="3" r="2.6" />
          <circle cx="0" cy="7" r="2.6" />
        </g>
        <path d="M-43-46c14-15 31-22 49-21" fill="none" stroke="#f5ded9" strokeWidth="7" strokeLinecap="round" opacity="0.35" />
      </g>
    </g>
  )
}

function RoseBloom({ uid, plant }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-rose`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={plant.lightColor} />
          <stop offset="0.55" stopColor={plant.color} />
          <stop offset="1" stopColor="#75484f" />
        </linearGradient>
        <filter id={`${uid}-rose-shadow`} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#56393e" floodOpacity="0.22" />
        </filter>
      </defs>
      <ellipse cx="0" cy="2" rx="68" ry="17" fill="#40513f" opacity="0.17" />
      <path d="M0-4C-8-73 7-132 1-195" fill="none" stroke="#587356" strokeWidth="10" strokeLinecap="round" />
      <path d="M-2-62c-41 6-65-8-74-37 34-9 62 2 79 29Z" fill="#6f8b68" />
      <path d="M2-95c38 0 62-16 70-45-33-6-61 8-73 35Z" fill="#8da381" />
      <g transform="translate(0 -195)" filter={`url(#${uid}-rose-shadow)`}>
        <path d="M0 50C-58 46-79 5-59-38-39-78 21-88 55-51 88-14 64 39 0 50Z" fill={`url(#${uid}-rose)`} />
        <path d="M-45-8C-31-45 12-57 42-31 18-28-1-16-8 8-15 29-3 38 16 45-34 45-58 25-45-8Z" fill="#c77e87" />
        <path d="M-18-25C7-46 37-27 36-1 11-12-11 2-14 24-31 11-34-9-18-25Z" fill="#e2a7aa" />
        <path d="M-2-15c18-10 33 6 24 22-5 10-18 15-30 9 13-2 20-9 18-18-2-7-6-11-12-13Z" fill="#f0c6c4" />
        <path d="M-42-42c18-18 40-23 61-18" fill="none" stroke="#f4d4d0" strokeWidth="7" strokeLinecap="round" opacity="0.32" />
      </g>
    </g>
  )
}

function IrisBloom({ uid, plant }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-iris`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={plant.lightColor} />
          <stop offset="0.62" stopColor={plant.color} />
          <stop offset="1" stopColor="#4f4c78" />
        </linearGradient>
        <filter id={`${uid}-iris-shadow`} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#4b486a" floodOpacity="0.22" />
        </filter>
      </defs>
      <ellipse cx="0" cy="2" rx="61" ry="15" fill="#40513f" opacity="0.16" />
      <path d="M0-4C-7-79 7-143 0-209" fill="none" stroke="#587356" strokeWidth="9" strokeLinecap="round" />
      <path d="M-3-50c-27-25-39-54-35-88 28 17 43 44 40 79Z" fill="#6f8b68" />
      <path d="M3-72c29-25 42-54 38-87-29 16-44 44-40 78Z" fill="#91a986" />
      <g transform="translate(0 -206)" filter={`url(#${uid}-iris-shadow)`}>
        <path d="M0 4C-21-24-18-61 0-87 19-60 22-24 0 4Z" fill={`url(#${uid}-iris)`} />
        <path d="M-4 6c-40-14-61-40-59-70 36 4 61 27 67 61Z" fill="#9289b2" transform="rotate(-7)" />
        <path d="M4 6c40-14 61-40 59-70-36 4-61 27-67 61Z" fill="#b9b1d1" transform="rotate(7)" />
        <path d="M-4-1c-48 8-70 33-66 66 36-1 62-19 74-52Z" fill="#6f6899" />
        <path d="M4-1c48 8 70 33 66 66-36-1-62-19-74-52Z" fill="#8279a8" />
        <path d="M0 0c-23 23-27 53-10 76 25-14 34-41 20-67Z" fill="#a59dc1" />
        <path d="M-9 10c6 22 10 36 12 52" fill="none" stroke="#d6b66d" strokeWidth="5" strokeLinecap="round" />
      </g>
    </g>
  )
}

function DaisyBloom({ uid }) {
  const petals = Array.from({ length: 14 }, (_, index) => index * (360 / 14))

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-daisy-petal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="0.66" stopColor="#eee9dc" />
          <stop offset="1" stopColor="#d2cbbc" />
        </linearGradient>
        <radialGradient id={`${uid}-daisy-center`} cx="38%" cy="32%" r="68%">
          <stop offset="0" stopColor="#ead07b" />
          <stop offset="1" stopColor="#bb8f32" />
        </radialGradient>
        <filter id={`${uid}-daisy-shadow`} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#4d5c48" floodOpacity="0.2" />
        </filter>
      </defs>
      <ellipse cx="0" cy="2" rx="62" ry="15" fill="#40513f" opacity="0.16" />
      <path d="M0-5C-7-68 5-126 0-190" fill="none" stroke="#5f7a5b" strokeWidth="9" strokeLinecap="round" />
      <path d="M-3-63c-37 2-59-13-67-41 32-7 59 6 72 32Z" fill="#77916f" />
      <path d="M2-91c35-4 57-21 63-49-31-4-56 10-66 39Z" fill="#96aa88" />
      <g transform="translate(0 -191)" filter={`url(#${uid}-daisy-shadow)`}>
        {petals.map((angle) => (
          <path
            key={angle}
            d="M0 5C-13-7-15-38 0-61 15-38 13-7 0 5Z"
            fill={`url(#${uid}-daisy-petal)`}
            transform={`rotate(${angle}) translate(0 -27)`}
          />
        ))}
        <circle r="30" fill={`url(#${uid}-daisy-center)`} />
        <g fill="#9f7628" opacity="0.45">
          <circle cx="-8" cy="-7" r="2.4" />
          <circle cx="4" cy="-10" r="2.5" />
          <circle cx="10" cy="2" r="2.3" />
          <circle cx="-4" cy="7" r="2.2" />
        </g>
      </g>
    </g>
  )
}

function BloomStage({ uid, plant }) {
  if (plant.id === 'peony') return <PeonyBloom uid={uid} />
  if (plant.id === 'rose') return <RoseBloom uid={uid} plant={plant} />
  if (plant.id === 'iris') return <IrisBloom uid={uid} plant={plant} />
  return <DaisyBloom uid={uid} />
}

export function PlantPreview({ plantId }) {
  const rawId = useId()
  const uid = `preview-${rawId.replaceAll(':', '')}`
  const plant = PLANTS.find((item) => item.id === plantId)

  if (!plant) return null

  return (
    <svg
      className="plant-preview"
      viewBox="-120 -292 240 316"
      aria-hidden="true"
      focusable="false"
    >
      <BloomStage uid={uid} plant={plant} />
    </svg>
  )
}

function PlantStage({ uid, plant, stage }) {
  if (stage.id === 'seed') return <SeedStage uid={uid} />
  if (stage.id === 'sprout') return <SproutStage uid={uid} />
  if (stage.id === 'bud') return <BudStage uid={uid} plant={plant} />
  return <BloomStage uid={uid} plant={plant} />
}

function TaskFlower({ uid, x, y, index, color }) {
  const scale = 0.72 + (index % 3) * 0.08

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 1C0-7 1-13 0-20" fill="none" stroke="#587356" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(0 -21)">
        <ellipse cy="-8" rx="5" ry="9" fill={color} />
        <ellipse cy="-8" rx="5" ry="9" fill={color} transform="rotate(72)" />
        <ellipse cy="-8" rx="5" ry="9" fill={color} transform="rotate(144)" />
        <ellipse cy="-8" rx="5" ry="9" fill={color} transform="rotate(216)" />
        <ellipse cy="-8" rx="5" ry="9" fill={color} transform="rotate(288)" />
        <circle r="4" fill={`url(#${uid}-task-center)`} />
      </g>
    </g>
  )
}

function GoalPlant({ goal, slot, selected, onSelect }) {
  const rawId = useId()
  const uid = rawId.replaceAll(':', '')
  const plant = PLANTS.find((item) => item.id === goal.plantId)
  const progress = calculateProgress(goal.tasks)
  const stage = getGrowthStage(progress)
  const completedCount = goal.tasks.filter((task) => task.completed).length

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect()
    }
  }

  return (
    <g
      className={`garden-plant garden-plant--${stage.id}${selected ? ' garden-plant--selected' : ''}`}
      transform={`translate(${slot.x} ${slot.y}) scale(${slot.scale})`}
      role="button"
      tabIndex="0"
      aria-label={`${goal.title}, ${plant.name.toLowerCase()}, ${stage.name.toLowerCase()}, прогресс ${Math.round(progress)}%`}
      aria-pressed={selected}
      onClick={(event) => {
        event.stopPropagation()
        onSelect()
      }}
      onKeyDown={handleKeyDown}
    >
      <defs>
        <radialGradient id={`${uid}-task-center`} cx="38%" cy="35%" r="70%">
          <stop offset="0" stopColor="#f4d98c" />
          <stop offset="1" stopColor="#bf913e" />
        </radialGradient>
      </defs>
      <rect className="garden-plant__hitbox" x="-60" y="-110" width="120" height="125" rx="38" />
      <ellipse className="garden-plant__focus" cx="0" cy="0" rx="91" ry="31" />
      <PlantStage uid={uid} plant={plant} stage={stage} />
      {Array.from({ length: completedCount }).map((_, index) => {
        const { x, y } = getTaskFlowerLocalPosition(slot, index)

        return (
          <TaskFlower
            key={index}
            uid={uid}
            x={x}
            y={y}
            index={index}
            color={index % 2 ? plant.lightColor : plant.color}
          />
        )
      })}
    </g>
  )
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const updateMatches = (event) => setMatches(event.matches)

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', updateMatches)
    } else {
      mediaQuery.addListener(updateMatches)
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', updateMatches)
      } else {
        mediaQuery.removeListener(updateMatches)
      }
    }
  }, [query])

  return matches
}

function GoalDetails({ goal, mobile = false, onOpenTasks, onToggleTask, onAddTask }) {
  const plant = PLANTS.find((item) => item.id === goal.plantId)
  const progress = calculateProgress(goal.tasks)
  const stage = getGrowthStage(progress)
  const completedCount = goal.tasks.filter((task) => task.completed).length

  return (
    <>
      <span className="goal-inspector__meta">{plant.name} · {stage.name}</span>
      {mobile ? (
        <DialogTitle className="goal-inspector__title">{goal.title}</DialogTitle>
      ) : (
        <h2>{goal.title}</h2>
      )}
      <div className="goal-inspector__summary">
        <span><strong>{Math.round(progress)}%</strong> прогресс</span>
        <span><strong>{completedCount}/{goal.tasks.length}</strong> выполнено</span>
      </div>
      <Progress
        value={Math.round(progress)}
        className="goal-inspector__progress"
        aria-label={`Прогресс ${Math.round(progress)}%`}
      />
      <div className="goal-inspector__tasks">
        <span className="goal-inspector__tasks-label">Задачи</span>
        {goal.tasks.length === 0 ? (
          <div className="goal-inspector__empty-tasks">
            <span>Пока нет задач</span>
            <Button type="button" variant="secondary" size="sm" onClick={() => onAddTask(goal.id)}>
              Добавить задачу
            </Button>
          </div>
        ) : (
          <ul className="goal-inspector__task-scroll">
            {goal.tasks.map((task) => (
              <li key={task.id}>
                <label className={task.completed ? 'inspector-task inspector-task--completed' : 'inspector-task'}>
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => onToggleTask(goal.id, task.id)}
                    className="inspector-task__checkbox"
                    aria-label={`${task.completed ? 'Отменить выполнение' : 'Выполнить'}: ${task.title}`}
                  />
                  <span>{task.title}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button type="button" variant="link" className="goal-inspector__action" onClick={onOpenTasks}>
        Открыть все задачи
        <span aria-hidden="true">→</span>
      </Button>
    </>
  )
}

function GoalInspector({ goal, placement, onClose, onOpenTasks, onToggleTask, onAddTask }) {
  return (
    <aside
      className={`goal-inspector goal-inspector--${placement}`}
      aria-label={`Задачи цели ${goal.title}`}
    >
      <Button
        type="button"
        variant="icon"
        size="icon"
        className="goal-inspector__close"
        onClick={onClose}
        aria-label="Закрыть карточку цели"
      >
        ×
      </Button>
      <GoalDetails
        goal={goal}
        onOpenTasks={onOpenTasks}
        onToggleTask={onToggleTask}
        onAddTask={onAddTask}
      />
    </aside>
  )
}

export default function IsometricGarden({ goals, onOpenTasks, onToggleTask, onAddTask }) {
  const rawId = useId()
  const prefix = rawId.replaceAll(':', '')
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [selectedGoalId, setSelectedGoalId] = useState(null)
  const selectedGoal = goals.find((goal) => goal.id === selectedGoalId)
  const sceneGoals = goals
    .map((goal, index) => ({ goal, slot: GARDEN_SLOTS[index % GARDEN_SLOTS.length] }))
    .sort((a, b) => a.slot.y - b.slot.y)
  const selectedSceneGoal = sceneGoals.find(({ goal }) => goal.id === selectedGoalId)
  const inspectorPlacement = selectedSceneGoal?.slot.x > 600 ? 'left' : 'right'
  const ids = {
    grass: `${prefix}-grass`,
    leftSoil: `${prefix}-left-soil`,
    rightSoil: `${prefix}-right-soil`,
    water: `${prefix}-water`,
    platformShadow: `${prefix}-platform-shadow`,
    softShadow: `${prefix}-soft-shadow`,
    surfaceClip: `${prefix}-surface-clip`,
  }

  function handleOpenTasks() {
    setSelectedGoalId(null)
    onOpenTasks()
  }

  function handleAddTask(goalId) {
    setSelectedGoalId(null)
    onAddTask(goalId)
  }

  return (
    <div className="isometric-garden">
      <svg
        className="isometric-garden__canvas"
        viewBox="0 0 1200 760"
        role="group"
        aria-label={goals.length ? `Сад: ${goals.length} целей` : 'Пустой сад'}
        onClick={() => setSelectedGoalId(null)}
      >
        <g className="isometric-garden__scene">
          <GardenPlatform ids={ids} />
          {sceneGoals.map(({ goal, slot }) => (
            <GoalPlant
              key={goal.id}
              goal={goal}
              slot={slot}
              selected={goal.id === selectedGoalId}
              onSelect={() => setSelectedGoalId((currentId) => (currentId === goal.id ? null : goal.id))}
            />
          ))}
        </g>
      </svg>

      {goals.length === 0 && (
        <div className="garden-empty-note">
          <span>Пустой сад</span>
          <strong>Посадите первую большую цель</strong>
        </div>
      )}

      {selectedGoal && !isMobile && (
        <GoalInspector
          goal={selectedGoal}
          placement={inspectorPlacement}
          onClose={() => setSelectedGoalId(null)}
          onOpenTasks={handleOpenTasks}
          onToggleTask={onToggleTask}
          onAddTask={handleAddTask}
        />
      )}

      {isMobile && (
        <Dialog
          open={Boolean(selectedGoal)}
          onOpenChange={(open) => {
            if (!open) setSelectedGoalId(null)
          }}
        >
          {selectedGoal && (
            <DialogContent className="goal-sheet">
              <div className="sheet-handle" aria-hidden="true" />
              <DialogDescription className="sr-only">
                Прогресс и задачи выбранной цели. Изменения сразу отражаются в саду.
              </DialogDescription>
              <GoalDetails
                goal={selectedGoal}
                mobile
                onOpenTasks={handleOpenTasks}
                onToggleTask={onToggleTask}
                onAddTask={handleAddTask}
              />
            </DialogContent>
          )}
        </Dialog>
      )}
    </div>
  )
}
