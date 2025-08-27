import Image from 'next/image'
import React from 'react'
import elevenLabs from '@/assets/images/sponsors/elevenlabs.webp'
import Link from 'next/link'

const ElevenLabs = () => {
  return (
    <div className='relative w-full h-36 overflow-hidden mb-10'>
      <Image
        src={elevenLabs}
        alt="ElevenLabs Background"
        width={150}
        height={30}
        className='w-full h-full object-cover'
      />
      <div className='absolute inset-0 flex flex-col gap-3 items-center justify-center z-10 text-white'>
        <p className='text-lg'>Powered By</p>
        <Link href="https://elevenlabs.io/text-to-speech" >
          <img
            src="https://eleven-public-cdn.elevenlabs.io/payloadcms/cy7rxce8uki-IIElevenLabsGrants%201.webp"
            alt="Text to Speech"
            className='md:w-[300px] w-[250px]'
          />
        </Link>
      </div>
    </div>
  )
}

export default ElevenLabs