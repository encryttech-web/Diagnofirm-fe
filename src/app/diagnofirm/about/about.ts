import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about.html',
  styleUrl: './about.scss'
})
export class About {

  ngAfterViewInit(): void {

  const counters = document.querySelectorAll('.stat-item strong');

  counters.forEach((counter: any) => {

    // Skip ISO text
    if (counter.innerText === 'ISO') {
      return;
    }

    let target = parseInt(counter.innerText.replace('+', ''));

    let start = 0;

    // Reset value before animation
    counter.innerText = '0';

    const interval = setInterval(() => {

      start++;

      // Add + symbol only for values having +
      if (counter.innerText.includes('+') || target === 40 || target === 25) {
        counter.innerText = start + '+';
      } else {
        counter.innerText = start.toString();
      }

      // Stop exactly at target
      if (start >= target) {

        if (target === 40 || target === 25) {
          counter.innerText = target + '+';
        } else {
          counter.innerText = target.toString();
        }

        clearInterval(interval);
      }

    }, 70);

  });

}





  // Existing Eight Pillars Array
  pillars = [
    { icon: '../../../assets/images/🤝 (2).png', title: 'Inclusiveness', description: 'Using input from our staff and clients in our quest to provide quality services.' },
    { icon: '../../../assets/images/⚡ (2).png', title: 'Competitiveness', description: 'Constantly adapting to ever-changing customer needs and requirements.' },
    { icon: '../../../assets/images/🎨 (1).png', title: 'Diversity & Care', description: 'Recognising each customer as a unique individual and customising care accordingly.' },
    { icon: '../../../assets/images/🔗 (1).png', title: 'Collaboration', description: 'Building partnerships in the community, with training institutions and corporate partners.' },
    { icon: '../../../assets/images/🏆 (1).png', title: 'Excellence', description: 'Recognising quality in all our services — never settling for less.' },
    { icon: '../../../assets/images/💡.png', title: 'Innovation', description: 'Keeping abreast of the latest technologies in medical laboratory science.' },
    { icon: '../../../assets/images/🌱.png', title: 'Social Responsibility', description: 'Putting the needs of Botswana and its people first with affordable pricing.' },
    { icon: '../../../assets/images/🎖️ (2).png', title: 'Dedication', description: 'Never compromising our core values and always aiming for customer satisfaction.' }
  ];

  // New Management Review Items (Left Side Grid)
  reviewItems = [
    { icon: '../../../assets/images/📅 copy.png', title: 'Policies & Procedures', desc: 'Suitability of all laboratory policies and operational procedures reviewed annually.' },
    { icon: '../../../assets/images/Container.png', title: 'Management Reports', desc: 'Reports from managerial and supervisory personnel across all branches.' },
    { icon: '../../../assets/images/Container (1).png', title: 'Internal Audits', desc: 'Outcome of recent internal programmes and corrective actions assessed.' },
    { icon: '../../../assets/images/Container (2).png', title: 'Effectiveness Review', desc: 'Effectiveness of previous actions taken and impact on quality system improvement.' },
    { icon: '../../../assets/images/Container (3).png', title: 'External Testing', desc: 'Assessment by external quality assessment programmes and certification bodies.' },
    { icon: '../../../assets/images/Container (4).png', title: 'Action Closure', desc: 'Action items closed when investigation results are implemented or assessed for added value.' }
  ];

  // New Review Pillars (Right Side Green Card)
  pillarsData = [
    { icon: '../../../assets/images/👑.png', title: 'Top Management', sub: 'Leadership-led quality oversight' },
    { icon: '../../../assets/images/📅.png', title: 'Annual Reviews', sub: 'Minimum twice per year' },
    { icon: '../../../assets/images/⚙️.png', title: 'Quality System', sub: 'Comprehensive system evaluation' },
    { icon: '../../../assets/images/🔧.png  ', title: 'Modifications', sub: 'Adaptive improvements applied' }
  ];
}