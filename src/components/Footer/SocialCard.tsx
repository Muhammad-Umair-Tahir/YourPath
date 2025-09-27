import React from 'react'
import Image from 'next/image'
import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react'

const SocialCard = () => {
  return (
    <main className='bg-white rounded-lg flex flex-row border-2 border-amber-500 md:w-3/5 w-4/5 mx-auto md:px-10 px-5 md:py-24 py-10 relative overflow-hidden justify-center items-center'>
      <section className='flex flex-col gap-8 items-center text-center'>
        <div className='space-y-1'>
          <h3 className='text-amber-700 text-2xl md:text-3xl lg:text-4xl font-semibold'>
            Become a part of our community
          </h3>
          <p className='text-amber-600 font-light md:text-2xl text-lg'>
            Join our socials to stay up to date
          </p>
        </div>
        <div className='flex flex-row items-center gap-5 justify-center'>
          <a href='https://www.facebook.com/people/MyPath-AI/61566506248800/' target='_blank' rel='noopener noreferrer' 
             className='p-2 rounded-full bg-amber-100 hover:bg-amber-200 transition-colors duration-200'>
            <Facebook className='md:w-5 w-4 md:h-5 h-4 text-amber-700' />
          </a>
          <a href='https://www.instagram.com/mypath_ai/#' target='_blank' rel='noopener noreferrer'
             className='p-2 rounded-full bg-amber-100 hover:bg-amber-200 transition-colors duration-200'>
            <Instagram className='md:w-5 w-4 md:h-5 h-4 text-amber-700' />
          </a>
          <a href='https://www.linkedin.com/company/mypathai/' target='_blank' rel='noopener noreferrer'
             className='p-2 rounded-full bg-amber-100 hover:bg-amber-200 transition-colors duration-200'>
            <Linkedin className='md:w-5 w-4 md:h-5 h-4 text-amber-700' />
          </a>
          <a href='https://www.youtube.com/@mypathai' target='_blank' rel='noopener noreferrer'
             className='p-2 rounded-full bg-amber-100 hover:bg-amber-200 transition-colors duration-200'>
            <Youtube className='md:w-5 w-4 md:h-5 h-4 text-amber-700' />
          </a>
        </div>
      </section>

    </main>
  )
}

export default SocialCard
